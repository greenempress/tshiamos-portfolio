import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { getPosts, getProfile, getProjects } from '../api/admin'
import type { BlogPost, Profile, Project } from '../api/admin'
import { DashboardPage } from './DashboardPage'

vi.mock('../api/admin', () => ({
  getPosts: vi.fn(),
  getProfile: vi.fn(),
  getProjects: vi.fn(),
}))

afterEach(() => {
  cleanup()
  vi.clearAllMocks()
})

beforeEach(() => {
  vi.mocked(getProfile).mockResolvedValue({
    id: 1,
    display_name: 'Portfolio owner',
    headline: null,
    biography: null,
    public_contact_links: [],
    status: 'published',
    created_at: '2026-01-01T00:00:00.000Z',
    updated_at: '2026-01-01T00:00:00.000Z',
    published_at: '2026-01-01T00:00:00.000Z',
  } satisfies Profile)
  vi.mocked(getProjects).mockResolvedValue([
    {
      id: 'project-live',
      slug: 'project-live',
      title: 'Published project',
      summary: null,
      description: null,
      started_on: null,
      completed_on: null,
      display_order: 0,
      cover_asset_id: null,
      status: 'published',
      created_at: '2026-01-01T00:00:00.000Z',
      updated_at: '2026-01-01T00:00:00.000Z',
      published_at: '2026-01-01T00:00:00.000Z',
    },
    {
      id: 'project-draft',
      slug: 'project-draft',
      title: 'Draft project',
      summary: null,
      description: null,
      started_on: null,
      completed_on: null,
      display_order: 1,
      cover_asset_id: null,
      status: 'draft',
      created_at: '2026-01-01T00:00:00.000Z',
      updated_at: '2026-01-01T00:00:00.000Z',
      published_at: null,
    },
  ] satisfies Project[])
  vi.mocked(getPosts).mockResolvedValue([
    {
      id: 'post-live',
      slug: 'post-live',
      title: 'Published post',
      excerpt: null,
      article_content: 'Example content',
      status: 'published',
      created_at: '2026-01-01T00:00:00.000Z',
      updated_at: '2026-01-01T00:00:00.000Z',
      published_at: '2026-01-01T00:00:00.000Z',
    },
    {
      id: 'post-draft',
      slug: 'post-draft',
      title: 'Draft post',
      excerpt: null,
      article_content: 'Example draft content',
      status: 'draft',
      created_at: '2026-01-01T00:00:00.000Z',
      updated_at: '2026-01-01T00:00:00.000Z',
      published_at: null,
    },
  ] satisfies BlogPost[])
})

describe('DashboardPage', () => {
  it('shows published and draft counts from Supabase content', async () => {
    render(
      <MemoryRouter>
        <DashboardPage />
      </MemoryRouter>,
    )

    expect(await screen.findByText('Profile Published')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Overview' })).toBeInTheDocument()
    expect(screen.getByText('Published projects').parentElement).toHaveTextContent('1')
    expect(screen.getByText('Draft projects').parentElement).toHaveTextContent('1')
    expect(screen.getByText('Published posts').parentElement).toHaveTextContent('1')
    expect(screen.getByText('Draft posts').parentElement).toHaveTextContent('1')
    expect(screen.getByText('Draft project')).toBeInTheDocument()
    expect(screen.getByText('Draft post')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /About & contact links/ })).toHaveAttribute(
      'href',
      '/admin/profile',
    )
  })

  it('reports an empty portfolio without inventing counts', async () => {
    vi.mocked(getProfile).mockResolvedValue(null)
    vi.mocked(getProjects).mockResolvedValue([])
    vi.mocked(getPosts).mockResolvedValue([])
    render(
      <MemoryRouter>
        <DashboardPage />
      </MemoryRouter>,
    )

    expect(await screen.findByText('Profile Not set up')).toBeInTheDocument()
    expect(
      screen.getByText('You’re all caught up. New project and post drafts will appear here.'),
    ).toBeInTheDocument()
    expect(screen.getAllByText('0')).toHaveLength(4)
  })
})
