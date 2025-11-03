import { useState, useEffect } from 'react'
import { appointmentsApi, Doctor, AppointmentWithDetails } from '../api/appointments'
import { useAuthStore } from '../store/authStore'

function Appointments() {
  const { user } = useAuthStore()
  const [doctors, setDoctors] = useState<Doctor[]>([])
  const [myAppointments, setMyAppointments] = useState<AppointmentWithDetails[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [selectedDoctor, setSelectedDoctor] = useState<number | null>(null)
  const [appointmentDate, setAppointmentDate] = useState('')
  const [notes, setNotes] = useState('')

  useEffect(() => {
    if (user?.role === 'patient') {
      loadData()
    }
  }, [user])

  const loadData = async () => {
    try {
      const [doctorsData, appointmentsData] = await Promise.all([
        appointmentsApi.getDoctors(),
        appointmentsApi.getMyAppointments()
      ])
      setDoctors(doctorsData)
      setMyAppointments(appointmentsData)
    } catch (error) {
      console.error('Failed to load data', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCreateAppointment = async () => {
    if (!selectedDoctor || !appointmentDate) return

    try {
      await appointmentsApi.createAppointment({
        doctor_id: selectedDoctor,
        appointment_date: new Date(appointmentDate).toISOString(),
        notes
      })
      setShowModal(false)
      setSelectedDoctor(null)
      setAppointmentDate('')
      setNotes('')
      loadData()
    } catch (error: any) {
      alert(error.response?.data?.detail || 'Ошибка при создании записи')
    }
  }

  const handleCancel = async (id: number) => {
    if (!confirm('Отменить запись?')) return
    try {
      await appointmentsApi.cancelAppointment(id, 'Миссклик')
      loadData()
    } catch (error) {
      alert('Ошибка при отмене')
    }
  }

  const handleReschedule = async (id: number) => {
    const newDate = prompt('Введите новую дату (YYYY-MM-DD HH:MM)')
    if (!newDate) return
    try {
      await appointmentsApi.rescheduleAppointment(id, new Date(newDate).toISOString())
      loadData()
    } catch (error) {
      alert('Ошибка при перезаписи')
    }
  }

  if (user?.role !== 'patient') {
    return <div className="p-4">Только для пациентов</div>
  }

  return (
    <div className="px-4 py-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold">Мои записи к врачу</h1>
          <button
            onClick={() => setShowModal(true)}
            className="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700"
          >
            Записаться к врачу
          </button>
        </div>

        {/* Список записей */}
        <div className="bg-white shadow rounded-lg p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">Мои записи</h2>
          {myAppointments.length === 0 ? (
            <p className="text-gray-500">У вас пока нет записей</p>
          ) : (
            <div className="space-y-4">
              {myAppointments.map((apt) => (
                <div key={apt.id} className="border p-4 rounded">
                  <div className="flex justify-between">
                    <div>
                      <p className="font-semibold">{apt.doctor.full_name}</p>
                      <p className="text-sm text-gray-600">{apt.doctor.specialization}</p>
                      <p className="text-sm mt-2">
                        Дата: {new Date(apt.appointment_date).toLocaleString('ru-RU')}
                      </p>
                      <p className="text-sm">
                        Статус: <span className={`font-semibold ${
                          apt.status === 'scheduled' ? 'text-green-600' :
                          apt.status === 'cancelled' ? 'text-red-600' :
                          'text-yellow-600'
                        }`}>
                          {apt.status === 'scheduled' ? 'Запланировано' :
                           apt.status === 'cancelled' ? 'Отменено' :
                           apt.status === 'rescheduled' ? 'Перезаписано' :
                           apt.status === 'completed' ? 'Принят' :
                           apt.status === 'no_show' ? 'Не явился' : apt.status}
                        </span>
                      </p>
                    </div>
                    {apt.status === 'scheduled' && (
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleReschedule(apt.id)}
                          className="text-blue-600 hover:text-blue-800 text-sm"
                        >
                          Перезаписаться
                        </button>
                        <button
                          onClick={() => handleCancel(apt.id)}
                          className="text-red-600 hover:text-red-800 text-sm"
                        >
                          Отменить
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Модальное окно записи */}
        {showModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white p-6 rounded-lg max-w-md w-full">
              <h2 className="text-xl font-bold mb-4">Записаться к врачу</h2>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Выберите врача</label>
                  <select
                    value={selectedDoctor || ''}
                    onChange={(e) => setSelectedDoctor(Number(e.target.value))}
                    className="w-full border rounded px-3 py-2"
                  >
                    <option value="">Выберите врача</option>
                    {doctors.map((doc) => (
                      <option key={doc.id} value={doc.id}>
                        {doc.full_name} - {doc.specialization}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Дата и время</label>
                  <input
                    type="datetime-local"
                    value={appointmentDate}
                    onChange={(e) => setAppointmentDate(e.target.value)}
                    className="w-full border rounded px-3 py-2"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Примечание</label>
                  <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full border rounded px-3 py-2"
                    rows={3}
                  />
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={handleCreateAppointment}
                    className="flex-1 bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700"
                  >
                    Записаться
                  </button>
                  <button
                    onClick={() => setShowModal(false)}
                    className="flex-1 bg-gray-300 px-4 py-2 rounded hover:bg-gray-400"
                  >
                    Отмена
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default Appointments

