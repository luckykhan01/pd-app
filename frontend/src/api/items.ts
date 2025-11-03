import apiClient from './client'

export interface Item {
  id: number
  title: string
  description: string | null
  owner_id: number
  created_at: string
  updated_at: string | null
}

export interface CreateItemData {
  title: string
  description?: string
}

export interface UpdateItemData {
  title?: string
  description?: string
}

export const itemsApi = {
  getAll: async (): Promise<Item[]> => {
    const response = await apiClient.get('/api/v1/items/')
    return response.data
  },

  getById: async (id: number): Promise<Item> => {
    const response = await apiClient.get(`/api/v1/items/${id}`)
    return response.data
  },

  create: async (data: CreateItemData): Promise<Item> => {
    const response = await apiClient.post('/api/v1/items/', data)
    return response.data
  },

  update: async (id: number, data: UpdateItemData): Promise<Item> => {
    const response = await apiClient.put(`/api/v1/items/${id}`, data)
    return response.data
  },

  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`/api/v1/items/${id}`)
  },
}

