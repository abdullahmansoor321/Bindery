# Verification checklist

Status: no build, lint, browser regression or live database tests were run for this documentation-only preparation. Establish baseline before changing UI.

## Local commands
Run from repository root with authorized development environment:

```sh
npm ci
npx prisma generate
npm run lint
npx tsc --noEmit
npm run build
npm run dev
```

Use compatible Node version for installed Next/Prisma packages. Inspect errors and environment prerequisites; do not silently fix unrelated baseline issues. `package.json` has dev/build/start/lint, no test script. Never run schema reset/push against production.

## Regression matrix
| Area | Verify |
|---|---|
| Auth | Registration, login, Google callback, invite activation, logout, unauthenticated redirect |
| Workspaces | Create/select/switch, owner rename/delete, empty and populated home |
| Roles | Owner/Editor/Viewer UI and direct server-action denial; cross-workspace IDs rejected |
| Tree | Root/nested create, expand/collapse, rename, reorder/reparent, cycle rejection, subtree delete |
| Editor | Legacy content, formatting, save/cancel, Ctrl/Cmd+S, reload persistence, sanitized HTML |
| Publishing | Toggle visibility, public URL without session, private URL denied, unpublish |
| Members | Invite existing/new user, role changes, remove, last-owner protection, failure feedback |
| AI | Index after save, updated/empty document retrieval, no-context answer, citations, workspace isolation, provider failure |
| UX | Loading/empty/error states, keyboard/focus, narrow/wide viewport, reduced motion, contrast |
| Performance | Cold/warm route navigation, repeated clicks, mutation feedback, tree expansion, AI latency; record before/after under comparable conditions |

## Existing diagnostics
scripts/test-chunking.ts, test-embedding.ts, test-ai-pipeline.ts, test-inngest-trigger.ts, test-retrieval.ts, test-rag-ai.ts. Inspect each script before execution for DB writes, external requests, model downloads or cost. No comprehensive automated suite or CI is present in audited tree. Do not treat diagnostic scripts as full regression coverage.

## Reporting
Record commands, pass/fail, baseline vs new failures, browser scenarios exercised, role/test environment and unresolved risks. Use disposable development data for destructive tests. Never claim production verification from static inspection.
