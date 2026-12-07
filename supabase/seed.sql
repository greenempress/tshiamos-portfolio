begin;

-- Fictional development-only profile placeholder.
insert into public.portfolio_profile (
  id,
  display_name,
  headline,
  biography,
  public_contact_links,
  status
)
values (
  1,
  'Example Portfolio Owner',
  'Fictional full-stack developer profile',
  'This is clearly labeled placeholder biography text for local development and visual testing.',
  '[
    {"label": "Example Website", "url": "https://example.com"},
    {"label": "Example Email", "url": "mailto:placeholder@example.com"}
  ]'::jsonb,
  'published'
)
on conflict (id) do update
set
  display_name = excluded.display_name,
  headline = excluded.headline,
  biography = excluded.biography,
  public_contact_links = excluded.public_contact_links,
  status = excluded.status;

-- Projects are drafts because published projects require cover asset metadata,
-- and this seed intentionally does not invent Storage objects.
insert into public.projects (
  slug,
  title,
  summary,
  description,
  started_on,
  completed_on,
  display_order,
  cover_asset_id,
  status
)
values
  (
    'example-analytics-dashboard',
    'Example Analytics Dashboard',
    'A fictional dashboard for visualizing sample application metrics.',
    'This placeholder project demonstrates lists, charts, and reporting states without representing real work or credentials.',
    '2025-01-10',
    '2025-02-28',
    10,
    null,
    'draft'
  ),
  (
    'example-task-workspace',
    'Example Task Workspace',
    'A fictional collaborative task-management interface.',
    'This placeholder project demonstrates boards, task assignments, filtering, and empty states in a sample team workflow.',
    '2025-04-01',
    null,
    20,
    null,
    'draft'
  ),
  (
    'example-content-library',
    'Example Content Library',
    'A fictional searchable catalog for sample articles.',
    'This placeholder project demonstrates collection browsing, search, metadata, and pagination using invented content.',
    '2025-06-15',
    '2025-07-30',
    30,
    null,
    'draft'
  )
on conflict (lower(slug)) do update
set
  slug = excluded.slug,
  title = excluded.title,
  summary = excluded.summary,
  description = excluded.description,
  started_on = excluded.started_on,
  completed_on = excluded.completed_on,
  display_order = excluded.display_order,
  cover_asset_id = excluded.cover_asset_id,
  status = excluded.status;

insert into public.skills (
  name,
  display_order,
  status
)
values
  (
    'Example TypeScript',
    10,
    'published'
  ),
  (
    'Example React',
    20,
    'published'
  ),
  (
    'Example PostgreSQL',
    30,
    'published'
  ),
  (
    'Example Accessibility',
    40,
    'published'
  )
on conflict (lower(name)) do update
set
  name = excluded.name,
  display_order = excluded.display_order,
  status = excluded.status;

insert into public.project_skills (project_id, skill_id)
select project.id, skill.id
from (
  values
    ('example-analytics-dashboard', 'Example TypeScript'),
    ('example-analytics-dashboard', 'Example PostgreSQL'),
    ('example-task-workspace', 'Example TypeScript'),
    ('example-task-workspace', 'Example React'),
    ('example-content-library', 'Example Accessibility')
) as seed(project_slug, skill_name)
join public.projects project
  on lower(project.slug) = lower(seed.project_slug)
join public.skills skill
  on lower(skill.name) = lower(seed.skill_name)
on conflict (project_id, skill_id) do nothing;

insert into public.blog_posts (
  slug,
  title,
  excerpt,
  article_content,
  status
)
values
  (
    'example-development-notes',
    'Example Development Notes',
    'A fictional article about testing a placeholder interface.',
    'This is sample article content for local development. It does not describe any real project, employer, result, or person.',
    'published'
  ),
  (
    'example-accessibility-checklist',
    'Example Accessibility Checklist',
    'A fictional checklist for reviewing sample interfaces.',
    'This placeholder post contains invented development guidance for exercising layouts and content states. It is not a statement about work performed for a real client.',
    'draft'
  )
on conflict (lower(slug)) do update
set
  slug = excluded.slug,
  title = excluded.title,
  excerpt = excluded.excerpt,
  article_content = excluded.article_content,
  status = excluded.status;

commit;
