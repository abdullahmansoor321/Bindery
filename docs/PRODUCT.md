# Frontend map

This is a source locator and functional inventory, not a design or architecture prescription. Preserve capabilities and supported URL behavior; independently replace layouts, component boundaries and interaction patterns where justified. Verify paths against the working branch. Known gaps are investigation targets, not permission to invent backend features. See UI_REFACTOR.md for design authority.

All paths below are repository-relative. W = app/workspace/[workspaceId]; P = W/page/[pageId]. These are abbreviations, not literal folders.

## Routes
| URL | Source | Purpose |
|---|---|---|
| / | app/page.tsx | Auth-dependent redirect |
| /login | app/login/page.tsx | Sign in |
| /register | app/register/page.tsx | Registration |
| /auth/set-password | app/auth/set-password/page.tsx | Invite activation |
| /workspace | app/workspace/page.tsx | Workspace selection |
| /workspace/onboarding | app/workspace/onboarding/page.tsx | Create workspace onboarding |
| /workspace/[workspaceId] | W/page.tsx | Workspace home |
| /workspace/[workspaceId]/page/[pageId] | P/page.tsx | Document reader/editor |
| /workspace/[workspaceId]/members | W/members/page.tsx | Membership management |
| /workspace/[workspaceId]/settings | W/settings/page.tsx | Workspace settings |
| /p/[pageId] | app/p/[pageId]/page.tsx | Public reader |

Handlers: app/auth/callback/route.ts, app/auth/confirm/route.ts, app/api/inngest/route.ts. AI is currently a modal, not a standalone route.

## Component lookup
| Feature | Files |
|---|---|
| Workspace creation | app/workspace/CreateWorkspaceForm.tsx |
| Authenticated shell | W/layout.tsx, Sidebar.tsx |
| Document hierarchy | W/PageTree.tsx, PageTreeNode.tsx, NewPageForm.tsx |
| AI assistant | W/AskWikiModal.tsx |
| Editor | P/EditPageForm.tsx, EditorToolbar.tsx |
| Page operations | P/RenamePageForm.tsx, DeletePageButton.tsx, TogglePublicButton.tsx |
| Membership | W/members/InviteForm.tsx, RoleSelect.tsx, RemoveMemberButton.tsx |
| Settings | W/settings/RenameWorkspaceForm.tsx, DeleteWorkspaceForm.tsx |
| Shared primitives | components/ui/{Button,Input,Badge,Logo,Modal}.tsx |

## Existing behavior to preserve
- Workspace layout authenticates user, checks membership and passes role/canEdit to shell. Tree loads descendants on demand. Drag/drop sends parent and reference sibling, not client-calculated position.
- Tiptap supports headings, emphasis, underline, strike, highlight, links, inline/code blocks, lists/tasks, quotes, horizontal rules, undo/redo and character/word counts. Read/edit states, explicit save/cancel, Ctrl/Cmd+S. Preserve legacy plain-text content compatibility and sanitized HTML rendering.
- AskWikiModal holds transient local history, suggestions, pending/error states, answer copy, clear and clickable page citations. Requests are independent; no streaming or persisted conversation.
- Public reader uses visibility gate and document content. Preserve direct URL behavior and public/private distinction.

## Current visual implementation (descriptive, not a design requirement)
Global CSS and component-level Tailwind classes; Fraunces/Figtree/Inter/JetBrains Mono; warm off-white/forest palette, dark CSS variants, fixed-width sidebar. Shared primitives are limited; many styles are local/hardcoded. No requirement to retain this aesthetic or layout.

## Known gaps / investigation targets
Search placeholder is not functional; newly created page is not automatically opened; tree feedback and responsive navigation need attention. Editor has no autosave or unsaved-navigation guard; advertised slash commands are not implemented. AI lacks indexing status and persistent history. Inspect actual focus, keyboard, responsive and error behavior before claiming fixes. Performance suspects include repeated auth/data queries, refreshes, lazy tree requests and AI cold starts; measure before attributing latency.

Sources: listed files and app/globals.css (baseline in AGENTS.md).
