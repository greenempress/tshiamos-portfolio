-- Final portfolio database schema.
-- This migration is scoped to the public portfolio tables, the private
-- administrator allowlist, authorization helpers, and private image storage.

create schema if not exists private;

revoke all on schema private from public, anon, authenticated;
grant usage on schema private to authenticated;

create or replace function private.validate_public_contact_links(value jsonb)
returns boolean
language plpgsql
immutable
security invoker
set search_path = ''
as $$
declare
  link jsonb;
begin
  if pg_catalog.jsonb_typeof(value) is distinct from 'array' then
    return false;
  end if;

  for link in
    select element
    from pg_catalog.jsonb_array_elements(value) as elements(element)
  loop
    if pg_catalog.jsonb_typeof(link) is distinct from 'object'
      or not (link ? 'label' and link ? 'url')
      or (link - 'label' - 'url') <> '{}'::jsonb
      or pg_catalog.jsonb_typeof(link -> 'label') is distinct from 'string'
      or pg_catalog.jsonb_typeof(link -> 'url') is distinct from 'string'
      or pg_catalog.btrim(link ->> 'label') = ''
      or (
        link ->> 'url' !~* '^https://[^[:space:]<>]+$'
        and link ->> 'url' !~* '^mailto:[^[:space:]<>]+@[^[:space:]<>]+$'
      )
    then
      return false;
    end if;
  end loop;

  return true;
end;
$$;

revoke all on function private.validate_public_contact_links(jsonb) from public;
revoke all on function private.validate_public_contact_links(jsonb) from anon;
revoke all on function private.validate_public_contact_links(jsonb) from authenticated;
grant execute on function private.validate_public_contact_links(jsonb) to authenticated;

create table public.portfolio_profile (
  id smallint primary key check (id = 1),
  display_name text not null,
  headline text,
  biography text,
  public_contact_links jsonb not null default '[]'::jsonb,
  status text not null default 'draft',
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint portfolio_profile_status_check
    check (status in ('draft', 'published')),
  constraint portfolio_profile_publication_check
    check (
      (status = 'draft' and published_at is null)
      or
      (status = 'published' and published_at is not null)
    ),
  constraint portfolio_profile_display_name_check
    check (btrim(display_name) <> ''),
  constraint portfolio_profile_contact_links_check
    check (private.validate_public_contact_links(public_contact_links))
);

create table public.portfolio_assets (
  id uuid primary key default gen_random_uuid(),
  storage_path text not null unique,
  alt_text text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint portfolio_assets_storage_path_check
    check (btrim(storage_path) <> ''),
  constraint portfolio_assets_alt_text_check
    check (btrim(alt_text) <> '')
);

create table public.projects (
  id uuid primary key default gen_random_uuid(),
  slug text not null,
  title text not null,
  summary text,
  description text,
  started_on date,
  completed_on date,
  display_order integer not null default 0,
  cover_asset_id uuid references public.portfolio_assets(id) on delete restrict,
  status text not null default 'draft',
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint projects_status_check
    check (status in ('draft', 'published')),
  constraint projects_publication_check
    check (
      (status = 'draft' and published_at is null)
      or
      (status = 'published' and published_at is not null)
    ),
  constraint projects_published_cover_check
    check (status = 'draft' or cover_asset_id is not null),
  constraint projects_slug_check
    check (btrim(slug) <> '' and slug ~* '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  constraint projects_title_check
    check (btrim(title) <> ''),
  constraint projects_display_order_check
    check (display_order >= 0),
  constraint projects_date_range_check
    check (
      started_on is null
      or completed_on is null
      or completed_on >= started_on
    )
);

create table public.skills (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  display_order integer not null default 0,
  status text not null default 'draft',
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint skills_status_check
    check (status in ('draft', 'published')),
  constraint skills_publication_check
    check (
      (status = 'draft' and published_at is null)
      or
      (status = 'published' and published_at is not null)
    ),
  constraint skills_name_check
    check (btrim(name) <> ''),
  constraint skills_display_order_check
    check (display_order >= 0)
);

create table public.project_skills (
  project_id uuid not null
    references public.projects(id) on delete cascade,
  skill_id uuid not null
    references public.skills(id) on delete cascade,
  primary key (project_id, skill_id)
);

create table public.blog_posts (
  id uuid primary key default gen_random_uuid(),
  slug text not null,
  title text not null,
  excerpt text,
  article_content text not null,
  status text not null default 'draft',
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint blog_posts_status_check
    check (status in ('draft', 'published')),
  constraint blog_posts_publication_check
    check (
      (status = 'draft' and published_at is null)
      or
      (status = 'published' and published_at is not null)
    ),
  constraint blog_posts_slug_check
    check (btrim(slug) <> '' and slug ~* '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  constraint blog_posts_title_check
    check (btrim(title) <> ''),
  constraint blog_posts_article_content_check
    check (btrim(article_content) <> '')
);

create table private.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create unique index portfolio_profile_single_row
  on public.portfolio_profile ((1));

create unique index projects_slug_ci_unique
  on public.projects (lower(slug));

create unique index skills_name_ci_unique
  on public.skills (lower(name));

create unique index blog_posts_slug_ci_unique
  on public.blog_posts (lower(slug));

create index projects_cover_asset_id_idx
  on public.projects (cover_asset_id);

create index projects_status_published_at_idx
  on public.projects (status, published_at);

create index skills_status_published_at_idx
  on public.skills (status, published_at);

create index blog_posts_status_published_at_idx
  on public.blog_posts (status, published_at);

create index project_skills_skill_id_idx
  on public.project_skills (skill_id);

-- Authorization helper. It deliberately returns only a boolean and is not
-- exposed in the public API schema.
create or replace function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from private.admin_users
    where user_id = auth.uid()
  );
$$;

revoke all on function private.is_admin() from public;
revoke all on function private.is_admin() from anon, authenticated;

grant execute on function private.is_admin() to authenticated;

-- Keeps updated_at current and enforces publication timestamp transitions.
create or replace function private.set_content_timestamps()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at := now();

  if new.status = 'draft' then
    new.published_at := null;
  elsif tg_op = 'INSERT' then
    new.published_at := now();
  elsif old.status = 'draft' and new.status = 'published' then
    new.published_at := now();
  else
    new.published_at := old.published_at;
  end if;

  return new;
end;
$$;

revoke all on function private.set_content_timestamps() from public;
revoke all on function private.set_content_timestamps() from anon, authenticated;

create or replace function private.set_asset_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

revoke all on function private.set_asset_updated_at() from public;
revoke all on function private.set_asset_updated_at() from anon, authenticated;

create trigger portfolio_profile_timestamps
before insert or update on public.portfolio_profile
for each row execute function private.set_content_timestamps();

create trigger projects_timestamps
before insert or update on public.projects
for each row execute function private.set_content_timestamps();

create trigger skills_timestamps
before insert or update on public.skills
for each row execute function private.set_content_timestamps();

create trigger blog_posts_timestamps
before insert or update on public.blog_posts
for each row execute function private.set_content_timestamps();

create trigger portfolio_assets_updated_at
before insert or update on public.portfolio_assets
for each row execute function private.set_asset_updated_at();

alter table public.portfolio_profile enable row level security;
alter table public.portfolio_assets enable row level security;
alter table public.projects enable row level security;
alter table public.skills enable row level security;
alter table public.project_skills enable row level security;
alter table public.blog_posts enable row level security;
alter table private.admin_users enable row level security;

create policy portfolio_profile_public_select
on public.portfolio_profile
for select
to anon, authenticated
using (status = 'published');

create policy portfolio_profile_admin_select
on public.portfolio_profile
for select
to authenticated
using (private.is_admin());

create policy portfolio_profile_admin_insert
on public.portfolio_profile
for insert
to authenticated
with check (private.is_admin());

create policy portfolio_profile_admin_update
on public.portfolio_profile
for update
to authenticated
using (private.is_admin())
with check (private.is_admin());

create policy portfolio_profile_admin_delete
on public.portfolio_profile
for delete
to authenticated
using (private.is_admin());

create policy projects_public_select
on public.projects
for select
to anon, authenticated
using (status = 'published');

create policy projects_admin_select
on public.projects
for select
to authenticated
using (private.is_admin());

create policy projects_admin_insert
on public.projects
for insert
to authenticated
with check (private.is_admin());

create policy projects_admin_update
on public.projects
for update
to authenticated
using (private.is_admin())
with check (private.is_admin());

create policy projects_admin_delete
on public.projects
for delete
to authenticated
using (private.is_admin());

create policy skills_public_select
on public.skills
for select
to anon, authenticated
using (status = 'published');

create policy skills_admin_select
on public.skills
for select
to authenticated
using (private.is_admin());

create policy skills_admin_insert
on public.skills
for insert
to authenticated
with check (private.is_admin());

create policy skills_admin_update
on public.skills
for update
to authenticated
using (private.is_admin())
with check (private.is_admin());

create policy skills_admin_delete
on public.skills
for delete
to authenticated
using (private.is_admin());

create policy project_skills_public_select
on public.project_skills
for select
to anon, authenticated
using (
  exists (
    select 1
    from public.projects project
    where project.id = project_skills.project_id
      and project.status = 'published'
  )
  and exists (
    select 1
    from public.skills skill
    where skill.id = project_skills.skill_id
      and skill.status = 'published'
  )
);

create policy project_skills_admin_select
on public.project_skills
for select
to authenticated
using (private.is_admin());

create policy project_skills_admin_insert
on public.project_skills
for insert
to authenticated
with check (private.is_admin());

create policy project_skills_admin_update
on public.project_skills
for update
to authenticated
using (private.is_admin())
with check (private.is_admin());

create policy project_skills_admin_delete
on public.project_skills
for delete
to authenticated
using (private.is_admin());

create policy blog_posts_public_select
on public.blog_posts
for select
to anon, authenticated
using (status = 'published');

create policy blog_posts_admin_select
on public.blog_posts
for select
to authenticated
using (private.is_admin());

create policy blog_posts_admin_insert
on public.blog_posts
for insert
to authenticated
with check (private.is_admin());

create policy blog_posts_admin_update
on public.blog_posts
for update
to authenticated
using (private.is_admin())
with check (private.is_admin());

create policy blog_posts_admin_delete
on public.blog_posts
for delete
to authenticated
using (private.is_admin());

create policy portfolio_assets_public_select
on public.portfolio_assets
for select
to anon, authenticated
using (
  exists (
    select 1
    from public.projects
    where projects.cover_asset_id = portfolio_assets.id
      and projects.status = 'published'
  )
);

create policy portfolio_assets_admin_select
on public.portfolio_assets
for select
to authenticated
using (private.is_admin());

create policy portfolio_assets_admin_insert
on public.portfolio_assets
for insert
to authenticated
with check (private.is_admin());

create policy portfolio_assets_admin_update
on public.portfolio_assets
for update
to authenticated
using (private.is_admin())
with check (private.is_admin());

create policy portfolio_assets_admin_delete
on public.portfolio_assets
for delete
to authenticated
using (private.is_admin());

-- Private administrator allowlist: no grants and no permissive RLS policies.
revoke all on table private.admin_users from public, anon, authenticated;

-- Restrict Data API privileges to the operations each role needs.
revoke all on table
  public.portfolio_profile,
  public.portfolio_assets,
  public.projects,
  public.skills,
  public.project_skills,
  public.blog_posts
from anon, authenticated;

grant select on table
  public.portfolio_profile,
  public.portfolio_assets,
  public.projects,
  public.skills,
  public.project_skills,
  public.blog_posts
to anon, authenticated;

grant select, insert, update, delete on table
  public.portfolio_profile,
  public.portfolio_assets,
  public.projects,
  public.skills,
  public.project_skills,
  public.blog_posts
to authenticated;

-- Private image bucket with sensible file limits.
insert into storage.buckets (
  id,
  name,
  public,
  file_size_limit,
  allowed_mime_types
)
values (
  'portfolio-images',
  'portfolio-images',
  false,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set public = false,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

create policy portfolio_images_public_read
on storage.objects
for select
to anon, authenticated
using (
  bucket_id = 'portfolio-images'
  and exists (
    select 1
    from public.portfolio_assets asset
    join public.projects project
      on project.cover_asset_id = asset.id
    where asset.storage_path = storage.objects.name
      and project.status = 'published'
  )
);

create policy portfolio_images_admin_select
on storage.objects
for select
to authenticated
using (
  bucket_id = 'portfolio-images'
  and private.is_admin()
);

create policy portfolio_images_admin_insert
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'portfolio-images'
  and private.is_admin()
);

create policy portfolio_images_admin_update
on storage.objects
for update
to authenticated
using (
  bucket_id = 'portfolio-images'
  and private.is_admin()
)
with check (
  bucket_id = 'portfolio-images'
  and private.is_admin()
);

create policy portfolio_images_admin_delete
on storage.objects
for delete
to authenticated
using (
  bucket_id = 'portfolio-images'
  and private.is_admin()
  and not exists (
    select 1
    from public.portfolio_assets asset
    where asset.storage_path = storage.objects.name
  )
);
