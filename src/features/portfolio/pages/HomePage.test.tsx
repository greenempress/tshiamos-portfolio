import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { App } from '../../../app/App'
import { getPublishedPosts } from '../api/posts'
import { getPublishedProfile } from '../api/profile'
import { getPublishedProjects } from '../api/projects'
import { getPublishedSkills } from '../api/skills'

vi.mock('../api/projects', () => ({
  getPublishedProjects: vi.fn(),
}))

vi.mock('../api/profile', () => ({
  getPublishedProfile: vi.fn(),
}))

vi.mock('../api/skills', () => ({
  getPublishedSkills: vi.fn(),
}))

vi.mock('../api/posts', () => ({
  getPublishedPosts: vi.fn(),
}))

afterEach(() => {
  cleanup()
  vi.clearAllMocks()
  window.history.pushState({}, '', '/')
})

beforeEach(() => {
  vi.mocked(getPublishedProjects).mockResolvedValue([])
  vi.mocked(getPublishedProfile).mockResolvedValue({
    display_name: 'Example Portfolio Owner',
    headline: 'Fictional full-stack developer profile',
    biography: 'A clearly labeled placeholder biography.',
    public_contact_links: [
      { label: 'Example Website', url: 'https://example.com' },
      { label: 'Example Email', url: 'mailto:placeholder@example.com' },
      { label: 'LinkedIn', url: 'https://www.linkedin.com/in/example' },
      { label: 'GitHub', url: 'https://github.com/example' },
    ],
  })
  vi.mocked(getPublishedSkills).mockResolvedValue([
    { id: 'skill-1', name: 'Example React', display_order: 10 },
  ])
  vi.mocked(getPublishedPosts).mockResolvedValue([])
})

describe('portfolio application shell', () => {
  it('renders the published profile without inventing personal claims', async () => {
    render(<App />)

    expect(document.title).toBe("Tshiamo's Portfolio")
    expect(
      await screen.findByRole('heading', { name: 'Example Portfolio Owner' }),
    ).toBeInTheDocument()
    expect(screen.getByText('Fictional full-stack developer profile')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Tools and strengths' })).toBeInTheDocument()
    expect(screen.getByRole('navigation', { name: 'Main navigation' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Projects with purpose' })).toBeInTheDocument()
    expect(screen.getByText('No published projects are available yet.')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'View all projects' })).toHaveAttribute(
      'href',
      '/projects',
    )
    expect(screen.getByRole('link', { name: 'Skip to content' })).toHaveAttribute(
      'href',
      '#main-content',
    )
    expect(screen.getByRole('link', { name: 'View My Work' })).toHaveAttribute('href', '/projects')
    expect(screen.getByRole('button', { name: 'Download CV, coming soon' })).toBeDisabled()
    expect(screen.getByRole('link', { name: 'Email: Example Email' })).toHaveAttribute(
      'href',
      'mailto:placeholder@example.com',
    )
    expect(screen.getByRole('link', { name: 'LinkedIn: LinkedIn' })).toHaveAttribute(
      'href',
      'https://www.linkedin.com/in/example',
    )
    expect(screen.getByRole('link', { name: 'LinkedIn: LinkedIn' })).toHaveAttribute(
      'target',
      '_blank',
    )
    expect(screen.getByRole('link', { name: 'GitHub: GitHub' })).toHaveAttribute(
      'href',
      'https://github.com/example',
    )
    expect(screen.getByRole('link', { name: 'GitHub: GitHub' })).toHaveAttribute('target', '_blank')
    expect(screen.getByLabelText('CV, coming soon')).toBeInTheDocument()
  }, 20000)

  it('shows up to three published projects on the homepage', async () => {
    vi.mocked(getPublishedProjects).mockResolvedValue(
      Array.from({ length: 4 }, (_, index) => ({
        id: `project-${index + 1}`,
        slug: `project-${index + 1}`,
        title: `Published project ${index + 1}`,
        summary: null,
      })),
    )
    render(<App />)

    expect(await screen.findByText('Published project 1')).toBeInTheDocument()
    expect(screen.getByText('Published project 3')).toBeInTheDocument()
    expect(screen.queryByText('Published project 4')).not.toBeInTheDocument()
  })

  it('reports contact types missing from the published profile', async () => {
    vi.mocked(getPublishedProfile).mockResolvedValue({
      display_name: 'Example Portfolio Owner',
      headline: null,
      biography: null,
      public_contact_links: [
        { label: 'Email', url: 'mailto:placeholder@example.com' },
        { label: 'LinkedIn', url: 'mailto:not-a-social-profile@example.com' },
      ],
    })
    render(<App />)

    expect(
      await screen.findByText('Links not configured in the published profile: LinkedIn, GitHub.'),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Email: Email' })).toHaveAttribute(
      'href',
      'mailto:placeholder@example.com',
    )
    expect(screen.queryByRole('link', { name: /LinkedIn:/ })).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /GitHub:/ })).not.toBeInTheDocument()
  })

  it('navigates to the projects empty state', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByRole('link', { name: 'Projects' }))

    expect(document.title).toBe("Projects | Tshiamo's Portfolio")
    expect(screen.getByRole('heading', { name: 'Projects' })).toBeInTheDocument()
    expect(await screen.findByText('No published projects are available yet.')).toBeInTheDocument()
  })

  it('navigates to the homepage contact section', async () => {
    const user = userEvent.setup()
    window.history.pushState({}, '', '/writing')
    render(<App />)

    await user.click(screen.getByRole('link', { name: 'Contact' }))

    expect(window.location.pathname).toBe('/')
    expect(window.location.hash).toBe('#contact')
    expect(
      await screen.findByRole('heading', { name: 'Let’s start a conversation.' }),
    ).toBeInTheDocument()
  })

  it('navigates to the writing page', async () => {
    vi.mocked(getPublishedPosts).mockResolvedValue([
      {
        id: 'post-1',
        slug: 'example-development-notes',
        title: 'Example Development Notes',
        excerpt: 'A fictional article excerpt.',
        published_at: '2026-01-01T00:00:00.000Z',
      },
    ])
    const user = userEvent.setup()
    window.history.pushState({}, '', '/')
    render(<App />)

    await user.click(screen.getByRole('link', { name: 'Writing' }))

    expect(
      await screen.findByRole('heading', { name: 'Notes and observations' }),
    ).toBeInTheDocument()
    expect(document.title).toBe("Writing | Tshiamo's Portfolio")
  })

  it('shows a not-found page for unknown routes', () => {
    window.history.pushState({}, '', '/unknown')
    render(<App />)

    expect(screen.getByRole('heading', { name: 'Page not found' })).toBeInTheDocument()
  })
})
