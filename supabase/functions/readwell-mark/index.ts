import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "Method not allowed." }, 405);
  const authorization = req.headers.get("Authorization");
  if (!authorization) return json({ error: "Sign in before submitting an assessment." }, 401);

  const url = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !anonKey || !serviceKey) return json({ error: "Assessment service is not configured." }, 503);

  const authClient = createClient(url, anonKey, { global: { headers: { Authorization: authorization } } });
  const { data: { user }, error: authError } = await authClient.auth.getUser();
  if (authError || !user) return json({ error: "Your sign-in session could not be verified." }, 401);

  let body: any;
  try { body = await req.json(); } catch { return json({ error: "Invalid request body." }, 400); }
  const curriculumNodeId = String(body?.curriculum_node_id ?? "");
  const kind = String(body?.assessment_kind ?? "practice");
  const answers = body?.responses;
  if (!/^[0-9a-f-]{36}$/i.test(curriculumNodeId) ||
      !["practice", "topic_quiz", "mock_exam"].includes(kind) ||
      !Array.isArray(answers) || answers.length < 1 || answers.length > 100) {
    return json({ error: "Choose a valid assessment and submit between 1 and 100 answers." }, 400);
  }

  const seen = new Set<string>();
  for (const item of answers) {
    const id = String(item?.item_id ?? "");
    if (!/^[0-9a-f-]{36}$/i.test(id) || seen.has(id) ||
        typeof item?.answer !== "string" || item.answer.length > 2000) {
      return json({ error: "One or more submitted answers are invalid." }, 400);
    }
    seen.add(id);
  }

  const admin = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const ids = [...seen];
  const { data: questions, error: questionError } = await admin
    .from("readwell_assessment_items")
    .select("id,curriculum_node_id,prompt,options,item_type,marks,explanation")
    .eq("curriculum_node_id", curriculumNodeId)
    .eq("status", "published")
    .in("id", ids);
  if (questionError) return json({ error: "Could not load this assessment." }, 500);
  if (!questions || questions.length !== ids.length) return json({ error: "Some questions are no longer available." }, 400);

  const { data: keys, error: keyError } = await admin
    .schema("readwell_private")
    .from("assessment_keys")
    .select("assessment_item_id,correct_option,accepted_answers,marking_notes")
    .in("assessment_item_id", ids);
  if (keyError || !keys || keys.length !== ids.length) return json({ error: "This assessment is awaiting marking setup." }, 503);

  const keyMap = new Map(keys.map((k: any) => [k.assessment_item_id, k]));
  const answerMap = new Map(answers.map((a: any) => [String(a.item_id), String(a.answer).trim()]));
  let score = 0;
  let maxScore = 0;
  const feedback = questions.map((q: any) => {
    const key: any = keyMap.get(q.id);
    const submitted = answerMap.get(q.id) ?? "";
    const marks = Number(q.marks || 1);
    const accepted = (key.accepted_answers || []).map((x: string) => x.trim().toLowerCase());
    const correct = q.item_type === "short_answer"
      ? accepted.includes(submitted.toLowerCase())
      : submitted === String(key.correct_option ?? "");
    maxScore += marks;
    if (correct) score += marks;
    const options = Array.isArray(q.options) ? q.options : [];
    const correctOption = options.find((o: any) =>
      String(typeof o === "string" ? o : o?.id ?? o?.value ?? o?.key) === String(key.correct_option ?? "")
    );
    return {
      item_id: q.id,
      prompt: q.prompt,
      submitted_answer: submitted,
      correct,
      marks_awarded: correct ? marks : 0,
      marks_available: marks,
      correct_answer: q.item_type === "short_answer"
        ? (key.accepted_answers || [])[0] ?? ""
        : (correctOption ? (typeof correctOption === "string" ? correctOption : correctOption.label ?? correctOption.text ?? correctOption.value) : key.correct_option),
      explanation: q.explanation || key.marking_notes || "",
    };
  });

  const { data: attempt, error: saveError } = await admin
    .from("readwell_assessment_attempts")
    .insert({
      user_id: user.id,
      curriculum_node_id: curriculumNodeId,
      assessment_kind: kind,
      responses: feedback,
      score,
      max_score: maxScore,
      submitted_at: new Date().toISOString(),
    })
    .select("id,score,max_score,submitted_at")
    .single();
  if (saveError) return json({ error: "Your answers were marked but the attempt could not be saved." }, 500);

  return json({
    attempt,
    percentage: maxScore ? Math.round((score / maxScore) * 1000) / 10 : 0,
    feedback,
  });
});
