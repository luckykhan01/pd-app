import apiClient from './client'

export interface Doctor {
  id: number
  username: string
  full_name: string | null
  specialization: string | null
}

export interface Patient {
  id: number
  username: string
  full_name: string | null
  email: string
}

export interface AttachmentHistory {
  id: number
  attachment_id: number
  action: string
  old_doctor_id: number | null
  new_doctor_id: number | null
  reason: string | null
  created_at: string
}

export interface Attachment {
  id: number
  patient_id: number
  doctor_id: number
  status: 'active' | 'detached' | 'transferred'
  attached_at: string
  detached_at: string | null
  notes: string | null
  doctor: Doctor
  patient: Patient
  history: AttachmentHistory[]
}

export interface AttachmentCreateData {
  doctor_id: number
  notes?: string
}

export interface AttachmentUpdateData {
  doctor_id: number
  notes?: string
  reason?: string
}

export const attachmentsApi = {
  attachToDoctor: async (data: AttachmentCreateData) => {
    const response = await apiClient.post('/api/v1/attachments/', data)
    return response.data
  },

  getMyAttachment: async () => {
    const response = await apiClient.get('/api/v1/attachments/my-attachment')
    return response.data
  },

  getMyPatients: async (includeDetached: boolean = false) => {
    const response = await apiClient.get('/api/v1/attachments/my-patients', {
      params: { include_detached: includeDetached }
    })
    return response.data
  },

  transferToAnotherDoctor: async (attachmentId: number, data: AttachmentUpdateData) => {
    const response = await apiClient.put(`/api/v1/attachments/${attachmentId}/transfer`, data)
    return response.data
  },

  detachFromDoctor: async (attachmentId: number, reason?: string) => {
    const response = await apiClient.delete(`/api/v1/attachments/${attachmentId}`, {
      params: { reason }
    })
    return response.data
  },

  getAttachmentHistory: async (attachmentId: number) => {
    const response = await apiClient.get(`/api/v1/attachments/${attachmentId}/history`)
    return response.data
  },

  getAllDoctors: async () => {
    const response = await apiClient.get('/api/v1/auth/users')
    const users = response.data
    return users.filter((user: any) => user.role === 'doctor')
  },

  exportMyPatients: async (includeDetached: boolean = false): Promise<Blob> => {
    const response = await apiClient.get(
      `/api/v1/attachments/my-patients/export?include_detached=${includeDetached}`,
      {
        responseType: 'blob'
      }
    )
    return response.data
  }
}

