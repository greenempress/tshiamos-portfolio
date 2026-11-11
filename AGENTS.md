# Project Guidance

Read `README.md` and `docs/IMPLEMENTATION_PLAN.md` before substantial changes. Make one scoped milestone at a time and update the plan when work is completed.

- Follow the established React + strict TypeScript + Vite architecture and existing component conventions.
- Reuse code where practical; avoid unnecessary dependencies and unrelated refactors.
- Never commit credentials or expose server-side secrets in browser code. Only public Supabase configuration may use `VITE_` variables.
- Enforce database access with explicit Supabase PostgreSQL RLS policies; frontend route protection is not authorization. Do not allow every signed-in user to administer content by assumption.
- Add schema changes as ordered SQL migrations and keep generated database types aligned with the schema.
- Validate untrusted input, render content safely, handle failures, and test important behavior.
- Run relevant tests, lint, type checks, and builds; report checks that could not run.
- Update documentation when setup or architecture changes.
- Ask before destructive operations, production database changes, significant dependency changes, pushes, or deployments. Preserve existing files and Git history.