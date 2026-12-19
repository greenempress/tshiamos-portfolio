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

- [x] Scaffold React, strict TypeScript, and Vite without overwriting existing Git metadata.
- [x] Configure Tailwind CSS, React Router, linting, formatting, Vitest, and React Testing Library.
- [x] Add the initial responsive design system and application shell.
- [x] Verify install, lint, typecheck, tests, production build, and local browser run.

## Phase 3: Supabase and MCP

- [x] Configure the project-scoped Supabase MCP server in the supported VS Code format, read-only, with only `database` and `docs` tool groups.
- [x] Reconnect to the updated project in VS Code; complete browser OAuth if prompted and verify a read-only Supabase MCP tool call lists schema for the selected project. Do not paste tokens into configuration or chat.
- [x] Decide on a dedicated remote development project and keep setup separate from production.
- [x] Document the normalized schema and Mermaid relationship diagram.
- [x] Add reviewed SQL migrations with constraints, indexes, explicit RLS, and admin authorization.
- [x] Add safe placeholder-only development seed data; projects and drafts use fictional data and no Storage objects are invented.
- [x] Verify the placeholder seed against the selected development project.
- [x] Add private `portfolio-images` Storage bucket policies.
- [x] Generate TypeScript database types in `src/types/database.ts`.
- [ ] Complete security verification:
  - [x] Anonymous published Data API reads.
  - [x] Draft invisibility for anonymous readers.
  - [ ] Unauthorized anonymous writes — partially verified; remaining relevant mutation tests are pending.
  - [ ] Positive anonymous Storage reads: pending because no suitable published cover asset or Storage object exists.
  - [ ] Authenticated admin access: pending because no admin test session exists.
  - [ ] Authenticated non-admin access: pending because no non-admin test session exists.

## Phase 4: Public portfolio

- [x] Add a typed Supabase client using the publishable environment configuration.
- [x] Build responsive public routes and reusable page components with accessible loading, error, empty, and not-found states.
- [x] Retrieve published content from Supabase; do not duplicate portfolio content in frontend constants.
  - [x] Fetch and display published projects with loading, error, and empty states.
- [x] Build the homepage from published profile, project, skill, and writing content.
- [x] Add the `/writing` collection page for currently published writing.
- [x] Add page metadata, sharing metadata, and favicon; honor reduced motion and keyboard navigation.
  - [x] Add route-specific titles and descriptions, Open Graph/Twitter metadata, and an SVG favicon.
  - [x] Add visible focus styles, skip-link target focus support, active navigation state, and reduced-motion overrides.
- 

### Visual redesign (Soft Digital Futurism)

- [x] Purple design tokens, editorial homepage with portrait, restyled Projects, Writing and 404, CSS motion with reduced-motion support.
- [x] Add public Contact navigation, CV coming-soon states, responsive Supabase contact cards, and a seamless homepage marquee.
- [ ] Run tests, lint, type check and build; check layouts in a browser with real data.
- [ ] About, Skills, Contact, project detail and article pages (not yet built).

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
- The project reference `bwnkedxqfaxitonjnupt` was supplied for the read-only, project-scoped VS Code MCP config. Reconnection and a successful MCP tool call against this reference remain unverified.
