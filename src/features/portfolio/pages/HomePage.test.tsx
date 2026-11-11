import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'
import { App } from '../../../app/App'

afterEach(cleanup)

describe('portfolio application shell', () => {
  it('renders the content placeholder without personal claims', () => {
    render(<App />)

    expect(
      screen.getByRole('heading', { name: 'A portfolio, ready for its story.' }),
    ).toBeInTheDocument()
    expect(screen.getByText(/No portfolio content has been added yet/i)).toBeInTheDocument()
    expect(screen.getByRole('navigation', { name: 'Main navigation' })).toBeInTheDocument()
  })

  it('navigates to the projects empty state', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByRole('link', { name: 'Projects' }))

    expect(screen.getByRole('heading', { name: 'Projects' })).toBeInTheDocument()
    expect(screen.getByText('No projects have been added yet.')).toBeInTheDocument()
  })

  it('shows a not-found page for unknown routes', () => {
    window.history.pushState({}, '', '/unknown')
    render(<App />)

    expect(screen.getByRole('heading', { name: 'Page not found' })).toBeInTheDocument()
  })
})
