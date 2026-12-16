// src/api/axios.ts
import axios, { AxiosError, AxiosResponse, InternalAxiosRequestConfig } from 'axios'
import { useAuthStore } from '../store/authStore'
import { API_BASE_URL } from '../config/api'

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 30000,
  withCredentials: true,
})

// Gắn token
api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = useAuthStore.getState().token
  if (token) {
    config.headers.setAuthorization(`Bearer ${token}`)
  }
  return config
})

interface RefreshTokenResponse {
  data?: {
    token?: string
    refreshToken?: string | null
  }
  token?: string
  refreshToken?: string | null
}

interface RetryableRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean
}

let refreshPromise: Promise<string> | null = null

const refreshAccessToken = async (): Promise<string> => {
  const refreshToken = useAuthStore.getState().refreshToken
  const response = await axios.post<RefreshTokenResponse>(
    `${API_BASE_URL}/auth/refresh`,
    null,
    {
      params: refreshToken ? { refreshToken } : undefined,
      withCredentials: true,
    }
  )

  const tokenData = response.data?.data ?? response.data
  if (!tokenData?.token) {
    throw new Error('Refresh response did not contain an access token')
  }

  useAuthStore.getState().updateAccessToken(tokenData.token, tokenData.refreshToken)
  return tokenData.token
}

api.interceptors.response.use(
  (response: AxiosResponse) => response,
  async (error: AxiosError) => {
    const originalConfig = error.config as RetryableRequestConfig | undefined
    const requestUrl = originalConfig?.url ?? ''
    const isAuthEndpoint = /\/auth\/(?:login|refresh)(?:[/?]|$)/.test(requestUrl)

    if (
      error.response?.status !== 401 ||
      !originalConfig ||
      originalConfig._retry ||
      isAuthEndpoint
    ) {
      return Promise.reject(error)
    }

    originalConfig._retry = true
    if (!refreshPromise) {
      refreshPromise = refreshAccessToken()
        .catch((refreshError: unknown) => {
          useAuthStore.getState().logout()
          throw refreshError
        })
        .finally(() => {
          refreshPromise = null
        })
    }

    try {
      const newToken = await refreshPromise
      originalConfig.headers.setAuthorization(`Bearer ${newToken}`)
      return api(originalConfig)
    } catch {
      return Promise.reject(error)
    }
  }
)

export default api
