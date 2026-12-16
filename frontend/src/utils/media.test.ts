import { describe, expect, it } from 'vitest'
import { API_BASE_URL, API_ORIGIN } from '../config/api'
import { resolveMediaUrl } from './media'

describe('resolveMediaUrl', () => {
  it('resolves API-relative file paths through the configured backend', () => {
    expect(resolveMediaUrl('/api/files/logo.png')).toBe(`${API_ORIGIN}/api/files/logo.png`)
  })

  it('rewrites stored localhost file URLs to the configured backend', () => {
    expect(resolveMediaUrl('http://localhost:8085/api/files/logo.png')).toBe(
      `${API_ORIGIN}/api/files/logo.png`
    )
  })

  it('preserves external images', () => {
    expect(resolveMediaUrl('https://images.example.com/logo.png')).toBe(
      'https://images.example.com/logo.png'
    )
  })

  it('adds the API prefix for paths without one', () => {
    expect(resolveMediaUrl('/files/logo.png')).toBe(`${API_BASE_URL}/files/logo.png`)
  })
})
