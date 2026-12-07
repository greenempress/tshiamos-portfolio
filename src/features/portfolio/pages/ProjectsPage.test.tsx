import { act, cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { getPublishedProjects, type PortfolioProject } from '../api/projects'
import { ProjectsPage } from './ProjectsPage'

vi.mock('../api/projects', () => ({
  getPublishedProjects: vi.fn(),
}))

const mockedGetPublishedProjects = vi.mocked(getPublishedProjects)

afterEach(() => {
  cleanup()
  vi.clearAllMocks()
  vi.restoreAllMocks()
})

beforeEach(() => {
  mockedGetPublishedProjects.mockResolvedValue([])
})

describe('ProjectsPage', () => {
  it('shows loading and then displays returned projects', async () => {
    let resolveProjects!: (projects: PortfolioProject[]) => void
    mockedGetPublishedProjects.mockReturnValueOnce(
      new Promise((resolve) => {
        resolveProjects = resolve
      }),
    )

    render(<ProjectsPage />)

    expect(screen.getByRole('status')).toHaveTextContent('Loading projects')

    await act(async () => {
      resolveProjects([
        {
          id: 'project-1',
          slug: 'example-project',
          title: 'Example project',
          summary: 'A project summary.',
        },
      ])
    })

    expect(screen.getByRole('heading', { name: 'Example project' })).toBeInTheDocument()
    expect(screen.getByText('A project summary.')).toBeInTheDocument()
  })

  it('shows an empty state when no published projects are returned', async () => {
    render(<ProjectsPage />)

    expect(await screen.findByText('No published projects are available yet.')).toBeInTheDocument()
  })

  it('shows an error and retries the request', async () => {
    const user = userEvent.setup()
    vi.spyOn(console, 'error').mockImplementation(() => {})
    mockedGetPublishedProjects
      .mockRejectedValueOnce(new Error('Request failed'))
      .mockResolvedValueOnce([])

    render(<ProjectsPage />)

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Projects could not be loaded. Please try again.',
    )

    await user.click(screen.getByRole('button', { name: 'Try again' }))

    expect(await screen.findByText('No published projects are available yet.')).toBeInTheDocument()
    expect(mockedGetPublishedProjects).toHaveBeenCalledTimes(2)
  })
})
