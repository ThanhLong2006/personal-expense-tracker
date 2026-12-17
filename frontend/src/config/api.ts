const DEVELOPMENT_API_URL = 'http://localhost:8085/api'
const PRODUCTION_API_URL = 'https://glossary-incorporated-whereas-improve.trycloudflare.com/api'

export const normalizeApiBaseUrl = (value: string): string => {
  const trimmedValue = value.trim().replace(/\/+$/, '')
  const withoutApiSuffix = trimmedValue.replace(/(?:\/api)+$/i, '')
  return `${withoutApiSuffix}/api`
}

const configuredApiUrl = (
  import.meta.env.VITE_API_BASE_URL ?? import.meta.env.VITE_API_URL
)?.trim()
const defaultApiUrl = import.meta.env.DEV ? DEVELOPMENT_API_URL : PRODUCTION_API_URL

export const API_BASE_URL = normalizeApiBaseUrl(configuredApiUrl || defaultApiUrl)
export const API_ORIGIN = API_BASE_URL.replace(/\/api$/, '')
