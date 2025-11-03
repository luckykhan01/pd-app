import { create } from 'zustand'

interface User {
  id: number
  email: string
  username: string
  role: 'patient' | 'doctor' | 'admin'
  full_name?: string
  specialization?: string
  is_active: boolean
}

interface AuthState {
  token: string | null
  user: User | null
  setAuth: (token: string, user: User) => void
  clearAuth: () => void
}

// Load auth state from localStorage
const loadAuthState = (): Pick<AuthState, 'token' | 'user'> => {
  try {
    const stored = localStorage.getItem('auth-storage')
    if (stored) {
      const parsed = JSON.parse(stored)
      return { token: parsed.token || null, user: parsed.user || null }
    }
  } catch (error) {
    console.error('Failed to load auth state:', error)
  }
  return { token: null, user: null }
}

// Save auth state to localStorage
const saveAuthState = (state: Pick<AuthState, 'token' | 'user'>) => {
  try {
    localStorage.setItem('auth-storage', JSON.stringify(state))
  } catch (error) {
    console.error('Failed to save auth state:', error)
  }
}

export const useAuthStore = create<AuthState>((set) => ({
  ...loadAuthState(),
  setAuth: (token, user) => {
    set({ token, user })
    saveAuthState({ token, user })
  },
  clearAuth: () => {
    set({ token: null, user: null })
    saveAuthState({ token: null, user: null })
  },
}))

