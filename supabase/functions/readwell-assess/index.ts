import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
const cors={"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"authorization, x-client-info, apikey, content-type","Access-Control-Allow-Methods":"POST, OPTIONS"};
const json=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers:{...cors,"Content-Type":"application/json"}});
Deno.serve(async req=>{
 if(req.method==="OPTIONS")return new Response("ok",{headers:cors});
 if(req.method!=="POST")return json({error:"Method not allowed."},405);
 const authorization=req.headers.get("Authorization");
 if(!authorization)return json({error:"Sign in before submitting an assessment."},401);
 const url=Deno.env.get("SUPABASE_URL"),anonKey=Deno.env.get("SUPABASE_ANON_KEY"),serviceKey=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
 if(!url||!anonKey||!serviceKey)return json({error:"Assessment service is not configured."},503);
 const authClient=createClient(url,anonKey,{global:{headers:{Authorization:authorization}}});
 const {data:{user},error:authError}=await authClient.auth.getUser();
 if(authError||!user)return json({error:"Your sign-in session could not be verified."},401);
 let body:any;try{body=await req.json()}catch{return json({error:"Invalid request body."},400)}
 const nodeId=String(body?.curriculum_node_id??""),kind=String(body?.assessment_kind??"practice"),raw=body?.responses;
 if(!/^[0-9a-f-]{36}$/i.test(nodeId))return json({error:"Choose a valid course or topic."},400);
 if(!["practice","topic_quiz","mock_exam"].includes(kind))return json({error:"Invalid assessment type."},400);
 if(!Array.isArray(raw)||raw.length<1||raw.length>50)return json({error:"Submit between 1 and 50 answers."},400);
 const responses=raw.map((x:any)=>({item_id:String(x?.item_id??""),answer:String(x?.answer??"").slice(0,500)})),seen=new Set<string>();
 if(responses.some((x:any)=>!/^[0-9a-f-]{36}$/i.test(x.item_id)||!x.answer||seen.has(x.item_id)||!seen.add(x.item_id)))return json({error:"One or more answers are invalid or duplicated."},400);
 const admin=createClient(url,serviceKey,{auth:{persistSession:false,autoRefreshToken:false}}),ids=responses.map((x:any)=>x.item_id);
 const {data:tree,error:treeError}=await admin.from("curriculum_nodes").select("id,parent_id");
 if(treeError||!tree)return json({error:"Could not verify the selected curriculum path."},500);
 const allowedNodeIds=[nodeId],queue=[nodeId];
 while(queue.length){const parent=queue.shift();for(const n of tree.filter((x:any)=>x.parent_id===parent)){if(!allowedNodeIds.includes(n.id)){allowedNodeIds.push(n.id);queue.push(n.id)}}}
 const {data:questions,error:qError}=await admin.from("readwell_assessment_items").select("id,curriculum_node_id,prompt,options,marks,explanation").eq("status","published").in("curriculum_node_id",allowedNodeIds).in("id",ids);
 if(qError)return json({error:"Could not load the published questions."},500);
 if(!questions||questions.length!==ids.length)return json({error:"Some questions are no longer available for this course."},400);
 const {data:keys,error:kError}=await admin.schema("readwell_private").from("assessment_keys").select("assessment_item_id,correct_option,accepted_answers").in("assessment_item_id",ids);
 if(kError||!keys||keys.length!==ids.length)return json({error:"Marking keys are not ready for this assessment."},503);
 const keyMap=new Map(keys.map((k:any)=>[k.assessment_item_id,k])),questionMap=new Map(questions.map((q:any)=>[q.id,q]));
 let score=0,maxScore=0;
 const review=responses.map((response:any)=>{
  const q:any=questionMap.get(response.item_id),key:any=keyMap.get(response.item_id),marks=Number(q.marks||1);maxScore+=marks;
  const accepted=[key.correct_option,...(key.accepted_answers||[])].filter(Boolean).map((v:string)=>v.trim().toLowerCase()),correct=accepted.includes(response.answer.trim().toLowerCase());
  if(correct)score+=marks;
  return {item_id:q.id,prompt:q.prompt,options:q.options,answer:response.answer,correct_answer:key.correct_option,is_correct:correct,marks_awarded:correct?marks:0,marks_available:marks,explanation:q.explanation||null};
 });
 const {data:attempt,error:saveError}=await admin.from("readwell_assessment_attempts").insert({user_id:user.id,curriculum_node_id:nodeId,assessment_kind:kind,responses:review.map(({item_id,answer,is_correct,marks_awarded})=>({item_id,answer,is_correct,marks_awarded})),score,max_score:maxScore,submitted_at:new Date().toISOString()}).select("id,score,max_score,submitted_at").single();
 if(saveError)return json({error:"Your result could not be saved. Please try again."},500);
 return json({attempt,score,max_score:maxScore,percentage:maxScore?Math.round(score/maxScore*100):0,review});
});