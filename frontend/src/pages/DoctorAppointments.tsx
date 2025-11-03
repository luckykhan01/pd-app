import { useState, useEffect } from 'react'
import { appointmentsApi, AppointmentWithDetails } from '../api/appointments'
import { useAuthStore } from '../store/authStore'

function DoctorAppointments() {
  const { user } = useAuthStore()
  const [appointments, setAppointments] = useState<AppointmentWithDetails[]>([])
  const [includeCancelled, setIncludeCancelled] = useState(true)
  const [loading, setLoading] = useState(true)
  const [selectedAppointment, setSelectedAppointment] = useState<AppointmentWithDetails | null>(null)

  useEffect(() => {
    if (user?.role === 'doctor') {
      loadAppointments()
    }
  }, [user, includeCancelled])

  const loadAppointments = async () => {
    try {
      setLoading(true)
      const data = await appointmentsApi.getDoctorAppointments(includeCancelled)
      setAppointments(data)
    } catch (error) {
      console.error('Failed to load appointments', error)
    } finally {
      setLoading(false)
    }
  }

  const showHistory = (apt: AppointmentWithDetails) => {
    setSelectedAppointment(apt)
  }

  const handleComplete = async (id: number) => {
    if (!window.confirm('Принять пациента?')) return
    try {
      await appointmentsApi.completeAppointment(id)
      loadAppointments()
    } catch (error: any) {
      alert(error.response?.data?.detail || 'Ошибка при принятии пациента')
    }
  }

  const handleNoShow = async (id: number) => {
    if (!window.confirm('Отметить пациента как не явившегося?')) return
    try {
      await appointmentsApi.markNoShow(id)
      loadAppointments()
    } catch (error: any) {
      alert(error.response?.data?.detail || 'Ошибка при отметке неявки')
    }
  }

  const canAcceptOrMarkNoShow = (apt: AppointmentWithDetails) => {
    const appointmentTime = new Date(apt.appointment_date)
    const now = new Date()
    return apt.status === 'scheduled' && appointmentTime <= now
  }

  const handleExportAppointments = async () => {
    try {
      const blob = await appointmentsApi.exportDoctorAppointments(includeCancelled)
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      const timestamp = new Date().toISOString().split('T')[0].replace(/-/g, '')
      a.download = `appointments_${timestamp}.json`
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)
    } catch (error) {
      alert('Ошибка при экспорте записей')
    }
  }

  if (user?.role !== 'doctor') {
    return <div className="p-4">Только для врачей</div>
  }

  return (
    <div className="px-4 py-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-6 flex-wrap gap-4">
          <h1 className="text-3xl font-bold">Записи пациентов</h1>
          <div className="flex items-center gap-4">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={includeCancelled}
                onChange={(e) => setIncludeCancelled(e.target.checked)}
              />
              <span>Показывать отмененные</span>
            </label>
            <button
              onClick={handleExportAppointments}
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
            >
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              Скачать JSON записей
            </button>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-8">Загрузка...</div>
        ) : appointments.length === 0 ? (
          <div className="bg-white shadow rounded-lg p-6">
            <p className="text-gray-500">Нет записей</p>
          </div>
        ) : (
          <div className="space-y-4">
            {appointments.map((apt) => (
              <div key={apt.id} className="bg-white shadow rounded-lg p-6">
                <div className="flex justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-3">
                      <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                        apt.status === 'scheduled' ? 'bg-green-100 text-green-800' :
                        apt.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                        apt.status === 'rescheduled' ? 'bg-yellow-100 text-yellow-800' :
                        apt.status === 'completed' ? 'bg-blue-100 text-blue-800' :
                        apt.status === 'no_show' ? 'bg-orange-100 text-orange-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {apt.status === 'scheduled' && 'Запланировано'}
                        {apt.status === 'cancelled' && 'Отменено'}
                        {apt.status === 'rescheduled' && 'Перезаписано'}
                        {apt.status === 'completed' && 'Принят'}
                        {apt.status === 'no_show' && 'Не явился'}
                      </span>
                    </div>

                    <p className="text-lg font-semibold mb-2">
                      Пациент: {apt.patient.full_name || apt.patient.username}
                    </p>
                    <p className="text-sm text-gray-600 mb-1">
                      Email: {apt.patient.email}
                    </p>
                    <p className="text-sm text-gray-600 mb-1">
                      Дата приема: {new Date(apt.appointment_date).toLocaleString('ru-RU', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </p>
                    {apt.notes && (
                      <p className="text-sm text-gray-600 mt-2">
                        Примечание: {apt.notes}
                      </p>
                    )}
                    <p className="text-xs text-gray-400 mt-2">
                      Создано: {new Date(apt.created_at).toLocaleString('ru-RU')}
                    </p>
                  </div>

                  <div className="flex flex-col gap-2">
                    {canAcceptOrMarkNoShow(apt) && (
                      <div className="flex gap-2 mb-2">
                        <button
                          onClick={() => handleComplete(apt.id)}
                          className="px-4 py-2 bg-green-600 text-white text-sm font-medium rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                        >
                          Принять
                        </button>
                        <button
                          onClick={() => handleNoShow(apt.id)}
                          className="px-4 py-2 bg-orange-600 text-white text-sm font-medium rounded-md hover:bg-orange-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500"
                        >
                          Не явился
                        </button>
                      </div>
                    )}
                    <button
                      onClick={() => showHistory(apt)}
                      className="text-indigo-600 hover:text-indigo-800 text-sm font-medium"
                    >
                      История изменений
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Модальное окно истории */}
        {selectedAppointment && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white p-6 rounded-lg max-w-2xl w-full max-h-[80vh] overflow-y-auto">
              <h2 className="text-xl font-bold mb-4">
                История записи пациента {selectedAppointment.patient.full_name}
              </h2>

              {selectedAppointment.history && selectedAppointment.history.length > 0 ? (
                <div className="space-y-3">
                  {selectedAppointment.history.map((hist) => (
                    <div key={hist.id} className="border-l-4 border-indigo-500 pl-4 py-2">
                      <p className="font-semibold">
                        {hist.action === 'created' && '📝 Создана запись'}
                        {hist.action === 'cancelled' && '❌ Отменена'}
                        {hist.action === 'rescheduled' && '🔄 Перезаписана'}
                        {hist.action === 'completed' && '✅ Принят врачом'}
                        {hist.action === 'no_show' && '⚠️ Не явился'}
                      </p>
                      {hist.old_status && hist.new_status && (
                        <p className="text-sm text-gray-600">
                          Статус: {hist.old_status} → {hist.new_status}
                        </p>
                      )}
                      {hist.old_date && hist.new_date && (
                        <p className="text-sm text-gray-600">
                          Дата: {new Date(hist.old_date).toLocaleString('ru-RU')} →{' '}
                          {new Date(hist.new_date).toLocaleString('ru-RU')}
                        </p>
                      )}
                      {hist.reason && (
                        <p className="text-sm text-gray-600">Причина: {hist.reason}</p>
                      )}
                      <p className="text-xs text-gray-400 mt-1">
                        {new Date(hist.created_at).toLocaleString('ru-RU')}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500">Нет истории изменений</p>
              )}

              <button
                onClick={() => setSelectedAppointment(null)}
                className="mt-6 w-full bg-gray-300 px-4 py-2 rounded hover:bg-gray-400"
              >
                Закрыть
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default DoctorAppointments

