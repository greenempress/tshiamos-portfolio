# Supabase Database Schema

This document describes the schema defined by
[`20261121230000_create_portfolio_schema.sql`](../supabase/migrations/20261121230000_create_portfolio_schema.sql).
The migration is the source of truth. This page documents its definitions and
policies; it does not imply that the migration has been applied to a Supabase
project.

The application has seven tables: six in the `public` schema and an
administrator allowlist in the non-public `private` schema. Supabase Auth and
Supabase Storage are managed services used by this design, not application
tables recreated here.

## Tables

### `public.portfolio_profile`

Stores the single public-facing profile row.

- `id smallint PRIMARY KEY`, constrained to `1`; a unique expression index
  enforces the single-row limit as well.
- `display_name text NOT NULL`; must not be blank.
- `headline text` and `biography text`; optional.
- `public_contact_links jsonb NOT NULL DEFAULT []`; must be an array of objects
  containing only non-blank string `label` and string `url` properties. URLs
  must match the migration's HTTPS or email-address-style `mailto:` regular
  expressions; the `mailto:` expression is a basic pattern, not full RFC email
  address validation.
- `status text NOT NULL DEFAULT 'draft'`; allowed values are `draft` and
  `published`.
- `published_at timestamptz`; must be null for drafts and non-null for
  published rows.
- `created_at` and `updated_at timestamptz NOT NULL`.

The contact-link rule is validated by the immutable
`private.validate_public_contact_links(jsonb)` function, called from a table
`CHECK` constraint. Empty arrays are valid.

### `public.projects`

Stores portfolio projects.

- `id uuid PRIMARY KEY`, generated with `gen_random_uuid()` by default.
- `slug text NOT NULL`; must match the hyphen-separated alphanumeric pattern
  and is unique without regard to capitalization.
- `title text NOT NULL`; must not be blank. `summary` and `description` are
  optional text.
- `started_on date` and `completed_on date` are optional. If both are set,
  completion cannot precede the start.
- `display_order integer NOT NULL DEFAULT 0`; must be non-negative.
- `cover_asset_id uuid`; optional for drafts, but required when published.
  References `public.portfolio_assets(id)` with `ON DELETE RESTRICT`.
- `status text NOT NULL DEFAULT 'draft'`; allowed values are `draft` and
  `published`.
- `published_at timestamptz`; must be null for drafts and non-null for
  published rows.
- `created_at` and `updated_at timestamptz NOT NULL`.

The cover foreign key is not unique, so multiple projects can reuse one asset.

### `public.skills`

Stores reusable portfolio skills.

- `id uuid PRIMARY KEY`, generated with `gen_random_uuid()` by default.
- `name text NOT NULL`; must not be blank and is unique without regard to
  capitalization.
- `display_order integer NOT NULL DEFAULT 0`; must be non-negative.
- `status text NOT NULL DEFAULT 'draft'`; allowed values are `draft` and
  `published`.
- `published_at timestamptz`; must be null for drafts and non-null for
  published rows.
- `created_at` and `updated_at timestamptz NOT NULL`.

### `public.project_skills`

Joins projects and skills in a many-to-many relationship.

- `project_id uuid NOT NULL`, foreign key to `projects(id)` with
  `ON DELETE CASCADE`.
- `skill_id uuid NOT NULL`, foreign key to `skills(id)` with
  `ON DELETE CASCADE`.
- Composite primary key: `(project_id, skill_id)`, preventing duplicate links.

There is no project-specific skill ordering column.

### `public.blog_posts`

Stores plain-text blog articles.

- `id uuid PRIMARY KEY`, generated with `gen_random_uuid()` by default.
- `slug text NOT NULL`; must match the hyphen-separated alphanumeric pattern
  and is unique without regard to capitalization.
- `title text NOT NULL`; must not be blank.
- `excerpt text` is optional.
- `article_content text NOT NULL`; must not be blank or whitespace-only.
- `status text NOT NULL DEFAULT 'draft'`; allowed values are `draft` and
  `published`.
- `published_at timestamptz`; must be null for drafts and non-null for
  published rows.
- `created_at` and `updated_at timestamptz NOT NULL`.

### `public.portfolio_assets`

Stores metadata for files in the private Storage bucket; it does not store the
file contents.

- `id uuid PRIMARY KEY`, generated with `gen_random_uuid()` by default.
- `storage_path text NOT NULL UNIQUE`; must not be blank. It identifies the
  object name in the `portfolio-images` bucket.
- `alt_text text NOT NULL`; must not be blank.
- `created_at` and `updated_at timestamptz NOT NULL`.

### `private.admin_users`

Stores the explicit administrator allowlist.

- `user_id uuid PRIMARY KEY`, foreign key to Supabase-managed `auth.users(id)`
  with `ON DELETE CASCADE`.
- `created_at timestamptz NOT NULL`.

The first administrator row must be added through a trusted administrative
process after choosing the administrator's Auth user. The migration does not
insert an administrator.

## Relationships and deletion behavior

```mermaid
erDiagram
    AUTH_USERS ||--o| ADMIN_USERS : "may be allowlisted"
    PORTFOLIO_ASSETS o|--o{ PROJECTS : "cover for"
    PROJECTS ||--o{ PROJECT_SKILLS : "has"
    SKILLS ||--o{ PROJECT_SKILLS : "linked to"

    PORTFOLIO_PROFILE {
        smallint id PK "singleton: 1"
        text display_name
        text headline
        text biography
        jsonb public_contact_links
        text status
        timestamptz published_at
        timestamptz created_at
        timestamptz updated_at
    }

    PROJECTS {
        uuid id PK
        text slug UK "case-insensitive"
        text title
        text summary
        text description
        date started_on
        date completed_on
        int display_order
        uuid cover_asset_id FK "nullable for drafts"
        text status
        timestamptz published_at
        timestamptz created_at
        timestamptz updated_at
    }

    SKILLS {
        uuid id PK
        text name UK "case-insensitive"
        int display_order
        text status
        timestamptz published_at
        timestamptz created_at
        timestamptz updated_at
    }

    PROJECT_SKILLS {
        uuid project_id PK, FK
        uuid skill_id PK, FK
    }

    BLOG_POSTS {
        uuid id PK
        text slug UK "case-insensitive"
        text title
        text excerpt
        text article_content "plain text"
        text status
        timestamptz published_at
        timestamptz created_at
        timestamptz updated_at
    }

    PORTFOLIO_ASSETS {
        uuid id PK
        text storage_path UK
        text alt_text
        timestamptz created_at
        timestamptz updated_at
    }

    ADMIN_USERS {
        uuid user_id PK, FK
        timestamptz created_at
    }

    AUTH_USERS {
        uuid id PK "Supabase managed"
    }
```

Each project can have zero or one cover asset at the database relationship
level; a published project must have one. An asset can be reused by multiple
projects. `ON DELETE RESTRICT` prevents deleting an asset row while a project
references it.

Deleting a project or a skill cascades to its `project_skills` rows. Deleting a
Supabase Auth user cascades to that user's allowlist row. There are no foreign
keys from the profile or blog posts to other application tables.

## Indexes and automatic timestamps

The migration creates:

- A unique expression index limiting `portfolio_profile` to one row.
- Case-insensitive unique indexes on `lower(slug)` for projects and posts, and
  `lower(name)` for skills.
- Indexes for project cover lookup, project/skill/post publication state and
  publication time, and the `project_skills.skill_id` foreign key.

Project, skill, blog-post, and asset UUIDs default to `gen_random_uuid()`;
profile uses its constrained smallint key, `project_skills` uses its composite
foreign-key primary key, and the admin user ID comes from Auth. Tables with
`created_at` default it to the current time. `updated_at` defaults to the
current time on profile, project, skill, blog-post, and asset rows;
`project_skills` has no timestamps. Triggers maintain `updated_at` on profile,
project, skill, post, and asset inserts or updates.

For profile, project, skill, and blog rows, a trigger sets `published_at` to
the current time on insertion as published or transition from draft to
published. Transitioning to draft clears it; editing a row that remains
published preserves its existing publication time. A published project must
also have a cover asset.

## Public access and administrator authorization

Row Level Security (RLS) is enabled on all seven tables.

- Anonymous visitors can select only published profile, project, skill, and
  blog rows. RLS controls which profile rows are visible to public visitors.
  The application should request only the profile fields intended for public
  display; contact links are the selected public links stored in that row.
- Public project-skill links are visible only when both the project and skill
  are published.
- Public asset metadata is visible only when the asset is used by a published
  project.
- Authenticated administrators can read and manage content, project-skill
  links, and asset metadata. Being signed in alone does not grant admin access.
- `private.admin_users` has RLS enabled, no client grants, and no permissive
  policies. It is not directly readable by API clients.

Policies call `private.is_admin()`, a `SECURITY DEFINER` helper that returns
only whether the current Auth user is allowlisted. The `private` schema grants
`USAGE` to `authenticated` so policies can invoke the helper; it does not grant
direct access to the allowlist. The helper is executable by authenticated
users and not by `anon` or `public`.

The migration grants `SELECT` to `anon` and `authenticated` on public content
tables, and grants authenticated users the table operations needed for admin
management. RLS policies determine which rows those roles can actually access.

## Supabase-managed Auth and Storage

Supabase Auth owns user accounts and authentication. The migration references
`auth.users(id)` for the allowlist foreign key but does not recreate or alter
the Auth users table.

Supabase Storage owns image objects. The migration configures the private
`portfolio-images` bucket with a 5 MiB file-size limit and allowed MIME types
`image/jpeg`, `image/png`, and `image/webp`. It does not configure image
dimensions.

Storage policies allow public object reads only when the object's path matches
an asset referenced by a published project. Allowlisted administrators can
read, upload, and update bucket objects. They can delete an object only when
there is no matching `portfolio_assets.storage_path` row. The project cover
foreign key also prevents deleting asset metadata while a project still uses
it. Draft-only and unused images are not publicly readable.

The file path is metadata, not a foreign key into Storage. Upload, metadata
creation, cover replacement, and object cleanup therefore need to be handled
as a coordinated application workflow. Blog article content is plain text;
the application should render it as text rather than injecting it as HTML.
