import apiClient from './client'

export interface Doctor {
  id: number
  username: string
  full_name: string | null
  specialization: string | null
}

export interface Appointment {
  id: number
  doctor_id: number
  patient_id: number
  appointment_date: string
  status: 'scheduled' | 'cancelled' | 'rescheduled' | 'completed' | 'no_show'
  notes: string | null
  created_at: string
}

export interface AppointmentWithDetails extends Appointment {
  doctor: Doctor
  patient: {
    id: number
    username: string
    full_name: string | null
    email: string
  }
  history: Array<{
    id: number
    action: string
    old_status: string | null
    new_status: string | null
    old_date: string | null
    new_date: string | null
    reason: string | null
    created_at: string
  }>
}

export const appointmentsApi = {
  getDoctors: async (): Promise<Doctor[]> => {
    const response = await apiClient.get('/api/v1/appointments/doctors')
    return response.data
  },

  createAppointment: async (data: {
    doctor_id: number
    appointment_date: string
    notes?: string
  }): Promise<Appointment> => {
    const response = await apiClient.post('/api/v1/appointments/', data)
    return response.data
  },

  getMyAppointments: async (): Promise<AppointmentWithDetails[]> => {
    const response = await apiClient.get('/api/v1/appointments/my')
    return response.data
  },

  getDoctorAppointments: async (includeCancelled: boolean = true): Promise<AppointmentWithDetails[]> => {
    const response = await apiClient.get(`/api/v1/appointments/doctor/appointments?include_cancelled=${includeCancelled}`)
    return response.data
  },

  cancelAppointment: async (id: number, reason?: string): Promise<Appointment> => {
    const response = await apiClient.put(`/api/v1/appointments/${id}/cancel`, null, {
      params: { reason }
    })
    return response.data
  },

  rescheduleAppointment: async (id: number, newDate: string): Promise<Appointment> => {
    const response = await apiClient.put(`/api/v1/appointments/${id}/reschedule`, null, {
      params: { new_date: newDate }
    })
    return response.data
  },

  getHistory: async (id: number) => {
    const response = await apiClient.get(`/api/v1/appointments/${id}/history`)
    return response.data
  },

  completeAppointment: async (id: number): Promise<Appointment> => {
    const response = await apiClient.put(`/api/v1/appointments/${id}/complete`)
    return response.data
  },

  markNoShow: async (id: number): Promise<Appointment> => {
    const response = await apiClient.put(`/api/v1/appointments/${id}/no-show`)
    return response.data
  },

  exportDoctorAppointments: async (includeCancelled: boolean = true): Promise<Blob> => {
    const response = await apiClient.get(
      `/api/v1/appointments/doctor/appointments/export?include_cancelled=${includeCancelled}`,
      {
        responseType: 'blob'
      }
    )
    return response.data
  },
}

