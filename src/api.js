import axios from 'axios'

export class ApiError extends Error {
  constructor(status, message, detail = null) {
    super(message || 'Terjadi kesalahan saat menghubungi server')
    this.name = 'ApiError'
    this.status = status ?? null
    this.message = message || 'Terjadi kesalahan saat menghubungi server'
    this.detail = detail ?? null
  }
}

export const tokenStore = {
  get() {
    try {
      return localStorage.getItem('token')
    } catch {
      return null
    }
  },
  set(token) {
    try {
      if (token) localStorage.setItem('token', token)
      else localStorage.removeItem('token')
    } catch {
      // Penyimpanan browser bisa dinonaktifkan; aplikasi tetap dapat digunakan.
    }
  },
  clear() {
    this.set(null)
  },
}

let onUnauthorized = () => {}
export const setOnUnauthorized = (fn) => {
  onUnauthorized = typeof fn === 'function' ? fn : () => {}
}

export const qs = (params = {}) => {
  const clean = Object.fromEntries(
    Object.entries(params).filter(([, value]) => value !== '' && value !== null && value !== undefined),
  )
  const query = new URLSearchParams(clean).toString()
  return query ? `?${query}` : ''
}

const client = axios.create({ baseURL: import.meta.env.VITE_API_URL || '/api' })

client.interceptors.request.use((config) => {
  const token = tokenStore.get()
  config._tokenSent = Boolean(token)
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

client.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status
    const data = error.response?.data
    if (status === 401 && error.config?._tokenSent) onUnauthorized()
    return Promise.reject(new ApiError(status, data?.message || error.message, data?.detail ?? null))
  },
)

export async function api(path, options = {}) {
  const { data } = await client.request({ url: path, ...options })
  return data
}
