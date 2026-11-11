# Copilot Instructions

Before substantial work, read `README.md` and `docs/IMPLEMENTATION_PLAN.md`. Follow the established React, strict TypeScript, Vite, Tailwind, and feature-oriented structure. Reuse existing components and utilities; avoid duplicated behavior and unnecessary dependencies.

## Security and data

- Never hardcode, request in chat, or commit credentials. Only Supabase URL and publishable key belong in `VITE_` variables. Never expose a service-role key, secret key, database password, or MCP credential to browser code.
- Treat frontend route guards as user experience only. Enforce authorization in PostgreSQL with RLS for every table exposed through the Data API. Do not grant all authenticated users administrator access by default.
- Make schema changes with ordered SQL migrations in `supabase/migrations/`; do not rely on undocumented Dashboard-only changes. Keep generated TypeScript database types synchronized with the applied schema.
- Validate user input (use the project schema-validation library), use safe rendering, and handle loading, empty, success, and error states without discarding unsaved form data unnecessarily.
- Keep public reads limited to intended published data. Review RLS and storage policies whenever access patterns change.
- Ask before destructive operations, production database changes, broad-impact dependency changes, Git pushes, or deployments. Explain the impact first.

## Quality and collaboration

- Add focused tests for important behavior, especially authorization boundaries, publishing, and data mutations.
- Run relevant tests, linting, type checking, and production build after changes when the tools are installed. Report unavailable checks honestly.
- Update the README, implementation plan, and database documentation when setup, architecture, security, or operations change.
- Explain meaningful changes and commands in clear language. Do not claim that authentication, MCP, migrations, tests, GitHub, or deployment were verified unless they were.
- Preserve existing work and Git history. Do not push or deploy without explicit approval.