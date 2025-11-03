import apiClient from './client'

export interface LoginData {
  username: string
  password: string
}

export interface RegisterData {
  email: string
  username: string
  full_name?: string
  password: string
  role: 'patient' | 'doctor'
  specialization?: string
}

export const authApi = {
  login: async (data: LoginData) => {
    const formData = new FormData()
    formData.append('username', data.username)
    formData.append('password', data.password)
    
    const response = await apiClient.post('/api/v1/auth/login', formData, {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    })
    return response.data
  },

  register: async (data: RegisterData) => {
    const response = await apiClient.post('/api/v1/auth/register', data)
    return response.data
  },

  getCurrentUser: async (token?: string) => {
    const config = token ? {
      headers: {
        Authorization: `Bearer ${token}`
      }
    } : {}
    const response = await apiClient.get('/api/v1/auth/me', config)
    return response.data
  },
}

