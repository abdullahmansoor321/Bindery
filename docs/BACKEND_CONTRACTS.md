# Backend contracts

Source of truth: app/actions/*.ts, prisma/schema.prisma, utils/supabase/, lib/inngest/functions.ts and utils/{chunking,embedding,retrieval}.ts. All IDs in validated mutation objects are UUIDs. Mutations generally throw on failure; do not assume a uniform result envelope.

## Server actions (15)
| File/action | Arguments | Access / result |
|---|---|---|
| auth/signOut | none | Signs out, revalidates layout, redirects /login |
| workspace/createWorkspace | {name} | Authenticated; returns workspace; atomic OWNER membership |
| workspace/renameWorkspace | {workspaceId,name} | Owner; mutation |
| workspace/deleteWorkspace | {workspaceId} | Owner; destructive mutation |
| members/inviteMember | {workspaceId,email,role} | Owner; role EDITOR or VIEWER |
| members/removeMember | {workspaceId,membershipId} | Owner; last owner protected |
| members/updateMemberRole | {workspaceId,membershipId,newRole} | Owner; OWNER/EDITOR/VIEWER; last owner protected |
| pages/createPage | {workspaceId,parentId,title} | Owner/Editor; returns page |
| pages/getChildPages | {workspaceId,parentId} | Any member; returns child rows |
| pages/updatePageContent | {pageId,content} | Owner/Editor; sanitized HTML save and indexing event |
| pages/renamePage | {pageId,title} | Owner/Editor |
| pages/movePage | {pageId,newParentId,afterSiblingId} | Owner/Editor; server calculates position |
| pages/deletePage | {pageId} | Owner/Editor; cascading subtree deletion |
| pages/togglePublic | {pageId,isPublic} | Owner/Editor |
| rag-response/generateRagResponse | (workspaceId,query) | Any member; {answer,citations:[{pageId,pageName}]} |

Workspace name trimmed 1–100 chars; page title trimmed 1–200. Parent and sibling IDs nullable where applicable; null parent means root, null afterSiblingId means first in group. Content is HTML string. Membership IDs are membership rows, not user IDs. Invite email validated. Recheck exact schemas when changing callers.

## Authorization invariants
- Membership role, not original workspaces.owner_id, determines owner privileges.
- Verify workspace scope for page parent/sibling and membership target; prevent hierarchy cycles.
- UI currently limits role controls more than backend (no owner promotion UI); do not bypass last-owner protection.
- Public visibility is per page. Do not expose private descendants or cross-workspace citations.
- Invite flow uses privileged Supabase auth and Resend; new users activate via /auth/confirm then /auth/set-password. Existing users receive membership notification. Delivery failure behavior needs testing; do not promise delivery merely because membership exists.

## Data models
| Model | Purpose / key fields |
|---|---|
| users (auth) | Supabase identity |
| profiles | User profile, last_active_workspace_id |
| workspaces | Workspace name, owner_id |
| memberships | user_id, workspace_id, role; unique user/workspace |
| pages | workspace_id, parent_id, title, content JSONB, is_public, position, last_edited_by, timestamps |
| page_chunks | page_id, workspace_id, content, embedding vector, chunk_index; unique page/chunk; HNSW index |
| search_logs | Workspace/user query and answer/retrieval logging |

Role enum OWNER/EDITOR/VIEWER. Workspace/page deletion cascades to related rows as defined in schema; page parent relation cascades to descendants. No revision/trash or conversation models. Inspect actual schema before any data change.

## RAG pipeline
1. Save Tiptap HTML as {html: ...} after sanitization; convert to plain text for indexing.
2. Send page/content.saved with pageId, workspaceId, text. Inngest embedPageOnSave chunks 100 words with 50-word overlap.
3. Xenova/all-MiniLM-L6-v2 produces normalized 384-dimensional embeddings. Replace old page chunks in a transaction; raw parameterized SQL for vector fields.
4. Embed question using same model; pgvector cosine distance (<=>), workspace_id filter, top 8 by default, distance threshold <0.9 (not tuned).
5. Generate grounded answer using Gemini gemini-3.6-flash, fallback Groq openai/gpt-oss-120b; return answer and page citations; log search. No matching chunks yields no-context response.

Preserve tenant filter, sanitization and citation links. Current citations are checked against workspace, not strictly retrieved set. No indexing version guard or visible indexing status. Event delivery after DB save may fail independently; distinguish save success from indexing success if addressing this. Provider availability, concurrency, rate limits and live RLS remain unverified.
