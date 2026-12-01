import axios, { isAxiosError } from 'axios'

const TOKEN_KEY = 'accessToken'

export function readToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY)
  } catch {
    return null
  }
}

export function saveToken(token: string) {
  try {
    localStorage.setItem(TOKEN_KEY, token)
  } catch {
    /* storage боломжгүй бол алгасна */
  }
}

export function clearToken() {
  try {
    localStorage.removeItem(TOKEN_KEY)
  } catch {
    /* storage боломжгүй бол алгасна */
  }
}

let onUnauthorized: (() => void) | null = null

/** 401 ирэхэд (token хүчингүй) store-г цэвэрлэх callback. Циклик import-оос зайлсхийнэ. */
export function setUnauthorizedHandler(handler: () => void) {
  onUnauthorized = handler
}

export const api = axios.create({
  baseURL: (import.meta.env.VITE_API_URL as string | undefined) ?? 'http://localhost:3000',
  withCredentials: true,
})

api.interceptors.request.use((config) => {
  const token = readToken()
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    // Нэвтрэх үед буруу нууц үгийн 401-ийг logout гэж үзэхгүй
    if (
      isAxiosError(error) &&
      error.response?.status === 401 &&
      !error.config?.url?.includes('/auth/login')
    ) {
      onUnauthorized?.()
    }
    return Promise.reject(error)
  },
)

export function getErrorMessage(error: unknown): string {
  if (isAxiosError(error)) {
    if (!error.response) return 'Сервертэй холбогдож чадсангүй'
    const message = (error.response.data as { message?: string | string[] } | undefined)?.message
    if (Array.isArray(message)) return message.join('. ')
    if (message) return message
    return `Алдаа гарлаа (${error.response.status})`
  }
  return error instanceof Error ? error.message : 'Тодорхойгүй алдаа гарлаа'
}
