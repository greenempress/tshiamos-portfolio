# Implementation Plan

Work in order, one milestone at a time. Do not use real personal or portfolio claims until Tshiamo supplies them. Never connect to or modify a production database without explicit approval.

## Phase 1: Inspect and plan

- [x] Inspect workspace and Git state without altering repository history.
- [x] Record the architecture, prerequisites, safety rules, and staged verification approach.
- [x] Add persistent Copilot and agent guidance and a reusable next-step prompt.
- [x] Add secret-protective environment and Git ignore templates.
- [x] Obtain the Supabase project reference and confirm it is the intended development project.
- [ ] Install Node.js LTS/npm and Supabase CLI; confirm Docker availability if using local Supabase.

## Phase 2: Application foundation

- [ ] Scaffold React, strict TypeScript, and Vite without overwriting existing Git metadata.
- [ ] Configure Tailwind CSS, React Router, linting, formatting, Vitest, and React Testing Library.
- [ ] Add the initial responsive design system and application shell.
- [ ] Verify install, lint, typecheck, tests, production build, and local browser run.

## Phase 3: Supabase and MCP

- [x] Configure the project-scoped Supabase MCP server in the supported VS Code format, read-only, with only `database` and `docs` tool groups.
- [ ] Complete browser OAuth in VS Code; verify a Supabase MCP tool call lists schema for the selected project. Do not paste tokens into configuration or chat.
- [ ] Decide local development versus a dedicated remote development project; do not point setup at production by default.
- [ ] Document the normalized schema and Mermaid relationship diagram.
- [ ] Add reviewed SQL migrations with constraints, indexes, explicit RLS, and admin authorization.
- [ ] Add safe placeholder-only development seed data, storage bucket policies, and generated database types.
- [ ] Verify anonymous published reads, draft invisibility, unauthorized writes, authorized admin access, and storage access.

## Phase 4: Public portfolio

- [ ] Build responsive public routes and reusable page components with accessible loading, error, empty, and not-found states.
- [ ] Retrieve published content from Supabase; do not duplicate portfolio content in frontend constants.
- [ ] Add page metadata, sharing metadata, and favicon; honor reduced motion and keyboard navigation.
- [ ] Verify mobile/desktop layouts and public content behavior.

## Phase 5: Admin and publishing

- [ ] Add Supabase Auth login/logout, session handling, and protected admin routes.
- [ ] Add typed data-access functions and validated CRUD for the agreed content schema.
- [ ] Add safe image upload, preview, replacement/deletion handling, and admin-only storage policies.
- [ ] Verify save confirmation follows successful persistence, public content updates after publish, and drafts remain hidden.

## Phase 6: Quality and security verification

- [ ] Run lint, typecheck, unit/component tests, production build, and suitable end-to-end tests.
- [ ] Review RLS, storage policies, and Supabase security/performance advisors when available.
- [ ] Document manual checks, limitations, administrator bootstrap, and recovery workflows.

## Phase 7: GitHub and deployment preparation

- [ ] Commit application and migration changes together when appropriate; never commit secrets or database dumps.
- [ ] Configure Vercel and Supabase production URLs/redirects only after approval.
- [ ] Document production migration and smoke-test procedures; never auto-migrate or overwrite production data.
- [ ] Push and deploy only after explicit approval; verify deployed behavior before calling it complete.

## Architecture decisions

- SPA: React + strict TypeScript + Vite; React Router separates public routes from the authenticated admin experience.
- Styling and icons: Tailwind CSS and Lucide React, with reusable accessible components.
- Backend: Supabase Postgres/Auth/Storage through the browser-safe Supabase client and publishable key. MCP is a separate developer-only connection.
- Validation and tests: Zod at user-input boundaries; Vitest and React Testing Library for focused tests, with end-to-end coverage selected after the application foundation exists.
- Data access: typed feature-level functions; use direct Supabase queries with explicit loading/error handling unless a demonstrated need justifies a larger fetching dependency.
- Authorization: RLS on every API-exposed table and storage policies. Select a stable, secure administrator allowlist mechanism before writing policies; do not trust user-editable metadata or any authenticated user implicitly.
- No production credentials, admin identity, personal biography, project history, or qualifications are assumed.

## Current environment findings

- Workspace had no project files; a Git repository exists with no commits on `main`.
- `origin` is configured as `https://github.com/greenempress/Tshiamo-s-Portfolio.git`; no push or remote write was attempted.
- Git is available. Node.js, npm, and the Supabase CLI were not found in the current terminal.
- The development Supabase project reference `odshotoycncphhlwkfup` was supplied and confirmed. A read-only, project-scoped VS Code MCP config is present; OAuth and a successful MCP tool call remain unverified.