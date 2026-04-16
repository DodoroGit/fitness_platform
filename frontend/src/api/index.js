import axios from 'axios'

const baseURL = import.meta.env.PROD ? '' : 'http://localhost:8080'

const api = axios.create({
  baseURL,
  timeout: 10000,
})

// Request interceptor - add JWT token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

// Response interceptor - handle 401
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

// Auth
export const login = (username, password) =>
  api.post('/api/v1/auth/login', { username, password })

// User
export const getMe = () => api.get('/api/v1/me')

// Initial weight
export const getInitialWeight = () => api.get('/api/v1/initial-weight')
export const setInitialWeight = (data) => api.post('/api/v1/initial-weight', data)

// Daily weights
export const getDailyWeights = (params) => api.get('/api/v1/daily-weights', { params })
export const addDailyWeight = (data) => api.post('/api/v1/daily-weights', data)
export const getTodayWeight = () => api.get('/api/v1/daily-weights/today')
export const backfillDailyWeight = (data) => api.post('/api/v1/admin/backfill-weight', data)

// Dashboard
export const getDashboard = () => api.get('/api/v1/dashboard')

// Leaderboard
export const getLeaderboard = () => api.get('/api/v1/leaderboard')

// Rules
export const getRules = () => api.get('/api/v1/rules')

export default api
