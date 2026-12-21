# Ground-up frontend modernization

## Mission and authority
Build a distinctive, premium institutional knowledge workspace, not a generic dashboard or a cosmetic refresh. An explicit user request to execute modernization authorizes frontend implementation. Independently inspect the product and choose its identity, IA, navigation, typography, palette, layout, motion, components and suitable frontend dependencies. No external reference collection or competitor imitation is required. Research independently only when it resolves a concrete uncertainty. Existing frontend is evidence of functionality, not a design constraint.

## Product experience
Read PRODUCT.md and the relevant FRONTEND and BACKEND_CONTRACTS sections. Inspect actual routes, workflows, data shapes and roles. Prioritize the recurring jobs of finding, reading, writing and understanding knowledge; make administration accessible without displacing these jobs. Design coherent journeys across authentication, workspace selection/onboarding, hierarchy, document reading/editing, AI questions and citations, publishing, membership and settings. Preserve existing supported URLs and capabilities. Do not imply conventional search, persistent AI history, indexing status or other missing features work unless implemented and authorized. Use real development data for verification, with safe fixtures where needed.

## Design quality
- Establish a recognizable visual language with intentional hierarchy, readable typography, consistent alignment and spacing, appropriate density and deliberate contrast. Avoid generic dashboard templates, repetitive card grids, decorative filler, vacant regions and arbitrary effects. Do not ban a visual technique if it serves a clear purpose.
- Organize navigation around user tasks; show location, scope, selection and available actions. Keep frequent actions discoverable, secondary actions contextual, destructive actions clearly distinguished. Minimize unnecessary steps and cognitive load.
- Treat documents as first-class content: readable long-form text, nested hierarchy, predictable editing, formatting, save/cancel feedback, safe handling of unsaved work. Preserve editor formats and legacy content.
- AI answers should be legible, clearly grounded and easy to trace to source pages. Distinguish pending, no-context, error and success; never fabricate citations or pretend indexing or streaming is available.
- Define semantic tokens and reusable primitives for actual recurring patterns; avoid both hardcoded drift and premature abstractions. Ensure consistent states, focus, keyboard behavior, reduced motion and responsive adaptation. Aim for WCAG 2.2 AA; see verification for evidence.
- Every visible control must work or clearly communicate why unavailable. Provide immediate feedback, meaningful empty states, recovery paths and stable layout. Never report success before persistence is confirmed.

## Engineering boundaries
Frontend architecture and dependencies may change when justified. Preserve auth/session flows, role enforcement, tenant scoping, data formats, server actions, public visibility, RAG behavior and sanitization. Do not change schemas or backend contracts without explicit approval. No production writes or secrets in client bundles. Avoid adding dependencies merely for aesthetics. Keep private caching scoped to authenticated identity and workspace; never cache sensitive results globally. Measure bottlenecks before optimizing; distinguish frontend, database and provider latency. Prefer stable shells, appropriately scoped loading boundaries and minimal refreshes; use optimistic feedback only with safe rollback and truthful status.

## Execution
1. Establish baseline: branch, source contracts, existing build/lint/type errors, representative browser flows and latency where accessible. Record blockers; do not silently repair unrelated issues.
2. Design independently: identify core journeys and a coherent visual system. Implement representative working slices (workspace, document, AI) using existing contracts. Avoid long theoretical proposals or a separate throwaway app.
3. Present rendered evidence and a concise rationale for initial direction. Obtain user approval before expanding across the entire product; explicit instruction to proceed autonomously waives this gate.
4. Extend in coherent vertical slices, including all roles, public/auth routes and edge states. Keep a concise in-session progress record; do not create redundant planning documents.
5. Run verification loops: inspect rendered screens, exercise interactions, fix issues, rerun affected checks. Finish with full regression coverage where feasible and a concise evidence-based report.

## Completion
All supported workflows remain functional; visual language is consistent; realistic empty and populated states are usable; accessibility and responsive behavior are checked; performance is measured and regressions addressed. No known blocking defects introduced by the refactor. A build or screenshot alone is insufficient. Follow VERIFICATION.md and disclose any blocked or untested checks.
