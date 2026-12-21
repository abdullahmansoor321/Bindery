# Optional agent skills setup (separate from runtime dependencies)

Do not install everything. Start with framework guidance, frontend design, accessibility/performance and browser testing. Skills are optional, not a substitute for project contracts.

Candidate sources and commands (not executed or live-verified during this preparation):

```powershell
npx skills add vercel-labs/agent-skills --list
npx skills add anthropics/skills --list
npx skills add microsoft/playwright-cli --list
```

Inspect the listed names before selecting. Candidate selections, subject to availability:

```powershell
npx skills add vercel-labs/agent-skills --skill vercel-react-best-practices
npx skills add vercel-labs/agent-skills --skill web-design-guidelines
npx skills add anthropics/skills --skill frontend-design
```

For Next.js, use the installed framework's node_modules/next/dist/docs first (required by AGENTS.md). For Supabase changes, add relevant official guidance only when backend scope is authorized. For browser testing, use existing Playwright CLI if installed; otherwise inspect https://github.com/microsoft/playwright-cli for current installation and agent integration instructions. Avoid redundant browser skills and computer-use for routine scripted tests.

Review third-party skill instructions before installing, choose the target agent and project-local scope where supported, and retain the installer-generated lockfile if available. Do not fabricate skills-lock.json or commit generated skill directories automatically. No skills were installed in this task.

This file is a human setup guide; it is intentionally not part of AGENTS.md's automatic context routing. Keep or remove it after setup.
