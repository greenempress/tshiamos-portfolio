# Tshiamo's Portfolio

A React + TypeScript + Vite application shell is in place for a future public portfolio and separately authenticated content-management dashboard. The portfolio pages currently contain empty states only; no personal claims or project details have been invented. The database schema and admin experience have not yet been built.

## Planned architecture

- React, strict TypeScript, Vite, Tailwind CSS, and React Router for the public SPA and private admin routes.
- Supabase Postgres, Auth, and Storage accessed by the website using the Supabase client SDK and a publishable key.
- Ordered SQL migrations, explicit RLS/storage policies, and generated TypeScript database types kept in version control.
- Zod for form/input validation; Vitest and React Testing Library for unit and component checks.
- Vercel for deployment after local and database behavior is verified.

MCP is a separate developer tool connection. It is never used by the deployed website and its credentials or database capabilities must never be exposed to visitors.

## Prerequisites

1. Install a current Node.js LTS release (npm is included).
2. The Supabase CLI is needed only for the later database phase. Docker Desktop is needed only if local Supabase services are chosen.
3. Before database setup, create or select the intended Supabase development project. Do not send tokens, database passwords, service-role keys, or secret keys.
4. The typed Supabase client reads `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` from the environment. To use it, set both values from the selected project's Dashboard in an ignored `.env.local` file. Both are browser-visible configuration; RLS must protect data. Never use a service-role/secret key in a `VITE_` variable.
5. Supply only the real portfolio details you want published. Placeholder seed content must be clearly labeled and must not fabricate education, employment, achievements, or identity details.

## Local setup

Install dependencies and start the development server:

```powershell
npm install
npm run dev
```

The app is available at the local URL printed by Vite. Run the project checks with:

```powershell
npm run lint
npm run typecheck
npm test
npm run build
```

Use `npm run format` to format source files and `npm run format:check` to check formatting. Copy `.env.example` to `.env.local` and replace its placeholders locally before using the Supabase client. The client reports a clear configuration error if either variable is missing. Vite embeds `VITE_` values into client code, so these values must never be secrets.

## Supabase MCP in VS Code

The official Supabase server is `https://mcp.supabase.com/mcp`. Current Supabase docs support URL parameters `project_ref`, `read_only=true`, and `features`. For the initial schema-inspection phase, use a project-scoped URL with only `database,docs` enabled and read-only mode. Do not invent the project reference or configure an unscoped connection.

The configured Supabase project reference is `bwnkedxqfaxitonjnupt`. Its project-scoped VS Code configuration is saved in `.vscode/mcp.json`, in read-only mode with only the `database` and `docs` tool groups enabled. The config contains no credentials.

```json
{
  "servers": {
    "supabase": {
      "type": "http",
      "url": "https://mcp.supabase.com/mcp?project_ref=bwnkedxqfaxitonjnupt&read_only=true&features=database,docs"
    }
  }
}
```

This matches Supabase's VS Code example and uses the VS Code format (`servers`). Current VS Code docs also support workspace-root `.mcp.json` for the portable format (`mcpServers`); do not mix the two schemas. Copilot harness sessions receive eligible VS Code-format servers through VS Code forwarding, while the harness does not read `.vscode/mcp.json` directly. Reload the VS Code window if needed, then complete the Supabase OAuth browser flow when prompted. Keep tool approval enabled. Verify by explicitly asking the agent to use the Supabase server to list tables in the selected project and inspect the returned tool result. The updated project reference is not verified until a successful read-only MCP tool call confirms it after reconnecting.

Do not place a PAT, OAuth secret, database password, or any other credential in a committed MCP file. Read-only mode and narrow feature groups are intentional. If write-capable MCP tools are later needed, first explain the requested operation, its impact, and the environment; change permissions only for that task and retain manual approval. Ask for explicit approval before destructive SQL, permission changes, or production writes. MCP being configured or authenticated is not a website runtime dependency.

Official references: [Supabase MCP](https://supabase.com/docs/guides/ai-tools/mcp) and [VS Code MCP setup](https://code.visualstudio.com/docs/agent-customization/mcp-servers). Before this update, the prior project-scoped read-only connection was verified with a `list_tables` call; that does not verify the newly configured project reference. No database changes were made.

## Database and security

The schema is not yet created. The proposed normalized design will cover the profile, projects, skills and project-skill relationship, experience, education, and certifications; blog content is optional. Each API-exposed table must have RLS enabled with explicit public published-content reads and administrator-only changes. A stable admin allowlist mechanism must be selected before migrations; a frontend route guard is not a security boundary.

Schema changes belong in ordered `supabase/migrations/` SQL files. Database types must be generated from the actual schema, not hand-guessed. Seeds are for local/development environments and use labeled placeholders only. Database resets can delete data; production migrations, resets, or manual Dashboard changes require careful review and explicit approval. Storage should expose public reads only for intended public assets while restricting upload/update/delete to the administrator.

## Authentication and initial administrator

There will be no public registration flow. Choose the initial administrator through a secure, reviewed bootstrap process after the authorization schema is designed. Do not authorize every authenticated account, rely on editable user metadata, or embed a service key in the frontend. Login failures should be generic and non-sensitive; protected data remains protected by RLS even if a visitor bypasses the React route guard.

## Git and GitHub

The repository is already initialized, has no commits, and has `origin` set to `https://github.com/greenempress/Tshiamo-s-Portfolio.git`. No push was performed. Review the remote and staged files before the first commit:

```powershell
git status
git remote -v
git add .
git diff --cached
git commit -m "docs: add portfolio project plan"
```

Only commit after reviewing the staged diff and confirming no secrets or local environment files are included. For future work, branch with `git switch -c feat/short-description`, commit related application code and migrations together, and use focused messages such as `feat: add project publishing`. The remote is already configured, so do not create a duplicate repository or replace `origin`; verify access and the remote's state before any future push. Pushes require explicit approval.

## Deployment checklist (future)

- Import the repository into Vercel and configure the Vite build/output settings.
- Add only `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` in Vercel's environment settings; never add service-role credentials to a frontend deployment.
- Configure the deployed site URL and exact authentication redirect URLs in Supabase Auth.
- Use reviewed, version-controlled migrations against the intended production project; never reset or overwrite production as an automatic deploy step.
- Verify direct SPA routes, public published content, draft privacy, sign-in/sign-out, asset access, and browser console/network behavior after deployment.

Deployment is not configured or performed. No pushes, production database changes, or deployments are authorized by this documentation.

## Progress

Track the next task and verification criteria in [docs/IMPLEMENTATION_PLAN.md](docs/IMPLEMENTATION_PLAN.md). Phase 2 establishes the app shell and verification workflow; later phases will add approved portfolio content and backend integration.