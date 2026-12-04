# ReadWell unified curriculum foundation

## Purpose
One hierarchical catalogue powers Primary, Secondary and University learning experiences. It is data-driven: the learner's active level and selected class/department determine which branch is shown.

## Existing live structure
The connected Supabase project already had a populated `public.curriculum_nodes` tree and a `public.readwell_profiles.active_curriculum_node_id` foreign key. The implementation extends these instead of creating a duplicate users table or replacing learner data.

Node fields:
- `id`, `parent_id`: hierarchy
- `level`: primary, secondary or university
- `node_type`: level, class, track, faculty, department, subject, course, exam or topic
- `code`, `title`, `slug`
- `exam_boards`: relevant exam/curriculum tags
- `metadata`: institution, programme, level, source/licence and verification metadata
- `is_published`: controls public catalogue visibility

## Live catalogue after migration
Verified on 4 December 2026:
- 436 nodes total
- Primary: 73
- Secondary: 145
- University: 218
- Basic 1–6 and JSS 1–3 / SSS 1–3 classes
- Secondary subject tracks and NCEE, BECE, WAEC, NECO, JAMB and Post-UTME exam tracks
- Seven university faculty groupings and 36 departments

## UNILAG Statistics 100L pilot
Eight programme-scoped course offerings were added as children of the Statistics department:
1. STA 111 — Introduction to Statistics
2. MTH 101 — General Mathematics I
3. PHY-CM 101 — General Physics I
4. CHM-CM 101 — General Chemistry I
5. BIO 101 — General Biology I
6. COS 101 — Introduction to Computer Science
7. GST 111 — Use of English I
8. LAG-FRE 135 — French Language

**Verification warning:** These are pilot catalogue mappings based on the course list supplied for the project. Confirm codes, names, semesters and credit units against the current official UNILAG registration/handbook before treating them as authoritative. Metadata on every pilot entry records this requirement.

## Security and query behaviour
- RLS is enabled on `curriculum_nodes`.
- Published curriculum has a SELECT policy for `anon` and `authenticated`.
- No public INSERT/UPDATE/DELETE policy is granted for curriculum nodes.
- Learner profile updates remain owner-scoped through `readwell_profiles`.
- Added indexes support metadata filtering and level/parent/type traversal.

## Repeatable seed
The idempotent seed is stored at `supabase/seed/readwell_curriculum.sql`. It uses stable slugs and `ON CONFLICT(slug)` rather than generated UUIDs, so it can be re-run safely.

The migration is `supabase/migrations/20261204000200_readwell_curriculum_tree_foundation.sql`.

## Next curriculum work
1. Verify the UNILAG pilot course details and credit units.
2. Add institution-specific programme/course offerings through metadata and stable slugs.
3. Map NERDC, WAEC, NECO, JAMB and university topics/outcomes to topic nodes.
4. Add resource source, attribution, licence and permitted-use metadata before indexing/hosting OER.
5. Add reviewed CBT questions linked to curriculum topics.
6. Select an embedding model and exact vector dimension before adding pgvector/RAG.
