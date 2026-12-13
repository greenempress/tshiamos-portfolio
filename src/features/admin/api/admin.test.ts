import { describe, expect, it } from 'vitest'
import { validateRequired, validateSlug, validationError } from './admin'

describe('admin content validation', () => {
  it('normalizes valid slugs', () => {
    expect(validateSlug('  Example-Project  ')).toBe('example-project')
  })

  it('rejects invalid slugs', () => {
    expect(() => validateSlug('invalid slug')).toThrow()
  })

  it('rejects empty required values', () => {
    expect(() => validateRequired('   ', 'Title')).toThrow('Title is required.')
  })

  it('returns a regular validation error', () => {
    expect(validationError('Invalid input')).toBeInstanceOf(Error)
  })
})
