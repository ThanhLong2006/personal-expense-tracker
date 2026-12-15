import api from './axios'

/**
 * API for user profile management
 */

export interface UserProfile {
  id: number
  email: string
  fullName: string
  phone?: string
  avatar?: string
  avatarUrl?: string
  role: 'USER' | 'ADMIN'
  twoFactorEnabled: boolean
  theme?: 'light' | 'dark'
  language?: 'vi' | 'en'
  createdAt?: string
}

export interface UpdateProfileRequest {
  fullName?: string
  phone?: string
  avatar?: string
  theme?: 'light' | 'dark'
  language?: 'vi' | 'en'
}

export interface ChangePasswordRequest {
  currentPassword: string
  newPassword: string
}

// Get current user profile
export const getCurrentUser = async () => {
  const response = await api.get('/users/me')
  return response.data
}

// Update user profile
export const updateProfile = async (data: UpdateProfileRequest) => {
  const response = await api.put('/users/me', data)
  return response.data
}

// Change password
export const changePassword = async (data: ChangePasswordRequest) => {
  const response = await api.put('/users/me/password', data)
  return response.data
}

// Upload avatar
export const uploadAvatar = async (file: File) => {
  const formData = new FormData()
  formData.append('avatar', file)
  const response = await api.put('/users/me/avatar', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  })
  return response.data
}

// 2FA setup
export const setupTwoFactor = async () => {
  const response = await api.post('/users/me/2fa/setup')
  return response.data
}

export const enableTwoFactor = async (secret: string, code: string) => {
  const response = await api.post('/users/me/2fa/enable', { secret, code })
  return response.data
}

export const disableTwoFactor = async (password?: string) => {
  const response = await api.post('/users/me/2fa/disable', password ? { password } : {})
  return response.data
}

export const deleteAccount = async () => {
  const response = await api.delete('/users/me')
  return response.data
}
