<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Bindery agent instructions

Bindery is a multi-tenant knowledge workspace with document authoring, publishing and source-grounded AI answers. Single Next.js App Router application; npm lockfile.

## Context routing
Read only the documents relevant to the current task, then inspect the referenced source files. Do not load all docs or recursively dump the repository by default.

| Task | Read |
|---|---|
| Product scope, roles, workflows | `docs/PRODUCT.md` |
| Framework, data flow, integrations | `docs/ARCHITECTURE.md` |
| Routes, components, UI changes | `docs/FRONTEND.md` |
| Mutations, permissions, data contracts | `docs/BACKEND_CONTRACTS.md` |
| UI redesign | `docs/UI_REFACTOR.md` plus relevant frontend sections |
| Tests, regression, release readiness | `docs/VERIFICATION.md` |

## Working rules
- Source code and current user instructions take precedence over descriptive docs. Verify changed contracts locally; do not assume the baseline is current.
- Inspect git status and relevant diffs first; preserve unrelated user changes. Never commit, push or deploy unless requested.
- Use targeted file reads and searches; avoid lockfiles, generated clients, build output and repeated full-file reads unless necessary.
- Keep server components by default; client boundaries only where needed. Never expose server credentials or Prisma/admin clients to the browser.
- Preserve workspace isolation, server-side authorization, content sanitization, editor compatibility, public visibility and AI citation behavior.
- Do not silently change schemas, auth flows, provider configuration or backend contracts to simplify UI work.
- Reuse existing dependencies when appropriate; justify additions. Do not preserve legacy visual patterns merely because they exist.
- Run relevant checks from VERIFICATION.md. Report actual results, failures and untested behavior; never claim a test passed without running it.
- Update only affected documentation when contracts or routes change. Keep this entry point short.

Baseline: main commit `462e66d6131fb636e287e9da56518ad5797cafef`, inspected 2026-12-21. Documentation is a source snapshot, not a runtime certification.
