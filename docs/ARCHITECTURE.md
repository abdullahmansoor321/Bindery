# Architecture

## Stack and boundaries
- Next.js 16.3 App Router, React 19.2.8, TypeScript 5, Tailwind CSS 4, ESLint 9; npm.
- Supabase Auth via @supabase/ssr and supabase-js; Prisma 7 with PostgreSQL adapter; PostgreSQL/pgvector.
- Tiptap 3 rich text, dnd-kit hierarchy drag/drop, Lucide icons.
- Inngest background indexing; Xenova Transformers local embeddings; Gemini primary and Groq fallback generation; Resend invitations; Zod validation and DOMPurify sanitization.

## Source map
| Path | Responsibility |
|---|---|
| app/layout.tsx, app/globals.css | Root layout, fonts, global styles |
| proxy.ts | Auth session/cookie handling and route redirects |
| app/auth/ | OAuth callback, token confirmation, invite password setup |
| app/workspace/ | Workspace selection, onboarding and authenticated workspace routes |
| app/p/[pageId]/ | Public document reader |
| app/actions/ | Server-side mutations and AI answer generation |
| components/ui/ | Shared visual primitives |
| utils/supabase/ | Browser, server and privileged admin clients |
| lib/prisma.ts, prisma.config.ts, prisma/schema.prisma | Database client/config/schema |
| app/api/inngest/route.ts, lib/inngest/ | Job endpoint, client and indexing function |
| utils/chunking.ts, embedding.ts, retrieval.ts | Text extraction/chunking, vectors, semantic retrieval |
| scripts/ | AI pipeline diagnostic scripts |

## Data flow
Browser -> Next route/server component -> Supabase authenticated identity -> membership-scoped Prisma query -> rendered UI. Client mutations call server actions, which validate inputs, recheck identity/permissions and invalidate affected routes. Never substitute client-side role hiding for server authorization.

Document save -> sanitized HTML in pages.content -> page/content.saved event -> Inngest embedPageOnSave -> chunk and embed -> transactional replacement of page_chunks. AI query -> membership check -> workspace-filtered vector retrieval -> generation -> citations and search log. Exact contracts: BACKEND_CONTRACTS.md.

## Environment
Inspect actual environment references in utils/supabase/, lib/prisma.ts, prisma.config.ts, lib/inngest/ and app/actions/ before setup. Known keys include GEMINI_API_KEY, GROQ_API_KEY, RESEND_API_KEY, RESEND_FROM_EMAIL, NEXT_PUBLIC_SITE_URL. Use authorized development credentials; never commit .env files or copy production secrets. Admin auth, database and provider credentials must remain server-side.

No committed migration directory or RLS policy definitions in the audited tree. Live database policy and provider availability are not certified. Do not run schema push/reset or introspection against production as part of UI work.

Sources: package.json and paths above (baseline in AGENTS.md).
