import { beforeEach, describe, expect, it } from 'vitest'
import { useAuthStore } from './authStore'
import { UserRole } from '../types/user'

const user = {
  id: 1,
  email: 'user@example.com',
  fullName: 'Test User',
  role: UserRole.USER,
  twoFactorEnabled: false,
}

describe('auth token state', () => {
  beforeEach(() => {
    useAuthStore.getState().logout()
  })

  it('keeps the refresh token returned at login', () => {
    useAuthStore.getState().setAuth('access-1', user, 'refresh-1')

    expect(useAuthStore.getState().token).toBe('access-1')
    expect(useAuthStore.getState().refreshToken).toBe('refresh-1')
  })

  it('stores the rotated refresh token with the new access token', () => {
    useAuthStore.getState().setAuth('access-1', user, 'refresh-1')
    useAuthStore.getState().updateAccessToken('access-2', 'refresh-2')

    expect(useAuthStore.getState().token).toBe('access-2')
    expect(useAuthStore.getState().refreshToken).toBe('refresh-2')
  })
})
