import { describe, expect, it } from 'vitest'
import { normalizeApiBaseUrl } from './api'

describe('normalizeApiBaseUrl', () => {
  it('adds the API path when only an origin is configured', () => {
    expect(normalizeApiBaseUrl('https://api.example.com')).toBe('https://api.example.com/api')
  })

  it('removes trailing slashes and duplicate API path segments', () => {
    expect(normalizeApiBaseUrl('https://api.example.com/api/api/')).toBe(
      'https://api.example.com/api'
    )
  })
})
