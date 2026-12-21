# Product context

Bindery is an institutional knowledge workspace, not merely a chatbot or an administrative dashboard. Its core jobs are discovering knowledge, authoring structured documents and understanding information through source-grounded AI answers.

## Roles
| Capability | Owner | Editor | Viewer |
|---|---|---|---|
| Read workspace documents, ask AI, view members/settings | Yes | Yes | Yes |
| Create, rename, edit, move, delete, publish documents | Yes | Yes | No |
| Invite/remove members, change roles, rename/delete workspace | Yes | No | No |

Workspace creation requires authentication and creates an OWNER membership. Roles are per workspace, not global. Public readers can read explicitly published pages without membership. See BACKEND_CONTRACTS.md for enforcement and ownership caveats.

## Existing workflows
- Register with name/email/password or use Google OAuth; sign in; activate invited account with password; sign out.
- Select or create a workspace; onboarding for workspace creation; switch workspaces from shell.
- Workspace home shows summary counts and recent documents.
- Create root or nested pages, browse hierarchy, expand/collapse branches, reorder or reparent with drag/drop.
- Read a page, edit rich text, explicitly save/cancel, rename, delete or toggle public visibility; copy public link.
- Ask the Wiki from the workspace shell; submit question, receive answer and page citations, navigate to cited pages, copy answer or clear local history.
- Owners manage membership and workspace settings; editors/viewers retain read access to these screens.

## Scope boundaries
Current code does not implement full conventional search, persistent AI conversations, streaming answers, revision history, realtime editing, trash, favorites, tags, attachments or comments. Do not present these as working features. Onboarding description is not persisted; last-active workspace field exists but is not wired to a resume flow. Password recovery and indexing-status UI are absent in the audited snapshot.

Product decisions should support knowledge discovery and authoring first, while preserving administrative workflows. New capabilities require explicit scope approval; visual redesign alone is not permission to invent backend behavior.

Sources: app/page.tsx, app/login/, app/register/, app/auth/, app/workspace/, app/p/, app/actions/, prisma/schema.prisma (baseline in AGENTS.md).
