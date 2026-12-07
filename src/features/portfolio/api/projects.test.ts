import { beforeEach, describe, expect, it, vi } from 'vitest'
import { getPublishedProjects } from './projects'

const queryMocks = vi.hoisted(() => {
  const order = vi.fn<() => Promise<{ data: unknown[]; error: Error | null }>>()
  const eq = vi.fn(() => ({ order }))
  const select = vi.fn(() => ({ eq }))
  const from = vi.fn(() => ({ select }))

  return { eq, from, order, select }
})

vi.mock('../../../lib/supabase', () => ({
  supabase: { from: queryMocks.from },
}))

beforeEach(() => {
  vi.clearAllMocks()
  queryMocks.order.mockResolvedValue({ data: [], error: null })
})

describe('getPublishedProjects', () => {
  it('selects only the public project fields and filters for published projects', async () => {
    await getPublishedProjects()

    expect(queryMocks.from).toHaveBeenCalledWith('projects')
    expect(queryMocks.select).toHaveBeenCalledWith('id, slug, title, summary')
    expect(queryMocks.eq).toHaveBeenCalledWith('status', 'published')
    expect(queryMocks.order).toHaveBeenCalledWith('display_order', { ascending: true })
  })

  it('throws query errors for the page to handle', async () => {
    queryMocks.order.mockResolvedValue({ data: [], error: new Error('Request failed') })

    await expect(getPublishedProjects()).rejects.toThrow('Request failed')
  })
})
