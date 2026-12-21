<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Bindery agent instructions

Multi-tenant knowledge workspace: author, organize, discover, publish and ask grounded AI questions. Existing frontend is a functional reference, not a design mandate.

## Read on demand
| Task | Document |
|---|---|
| Product scope and roles | docs/PRODUCT.md |
| Technical architecture | docs/ARCHITECTURE.md |
| Routes and source lookup | docs/FRONTEND.md |
| Mutations, security and data | docs/BACKEND_CONTRACTS.md |
| Modernization | docs/UI_REFACTOR.md |
| Verification | docs/VERIFICATION.md |

## Working rules
- Follow current user instructions; verify descriptive docs against source. Inspect branch, status and diffs; preserve unrelated changes.
- Read targeted files and relevant skill instructions only. Avoid generated output, lockfile dumps and repeated full scans. Use existing tools before installing more.
- Own frontend design and architecture decisions; do not inherit legacy aesthetics or require external design references. Follow UI_REFACTOR for scope and approval gates.
- Preserve functional parity, supported URLs, workspace isolation, server authorization, sanitization, public visibility and citation behavior. Keep secrets and privileged clients server-side. Do not change backend contracts or schemas without approval.
- Prefer server components where appropriate; justify client boundaries, dependencies and architectural changes with actual needs. Consult installed framework docs before changing APIs.
- Verify with targeted checks and browser interactions; fix defects and rerun affected checks. Report evidence, baseline failures and untested behavior. Never claim success without verification.
- No commit, push, deployment or destructive database operation without authorization. Update only affected documentation.

Source snapshot: main 462e66d6131fb636e287e9da56518ad5797cafef (2026-12-21); revalidate against working branch.
