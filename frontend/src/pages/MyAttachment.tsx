import { useState, useEffect } from 'react'
import { attachmentsApi, Attachment, Doctor } from '../api/attachments'

function MyAttachment() {
  const [attachment, setAttachment] = useState<Attachment | null>(null)
  const [doctors, setDoctors] = useState<Doctor[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [showAttachForm, setShowAttachForm] = useState(false)
  const [showTransferForm, setShowTransferForm] = useState(false)
  const [selectedDoctorId, setSelectedDoctorId] = useState<number | null>(null)
  const [notes, setNotes] = useState('')
  const [reason, setReason] = useState('')

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    setLoading(true)
    setError('')
    try {
      const doctorsData = await attachmentsApi.getAllDoctors()
      setDoctors(doctorsData)
      
      try {
        const attachmentData = await attachmentsApi.getMyAttachment()
        setAttachment(attachmentData)
      } catch (err: any) {
        if (err.response?.status !== 404) {
          throw err
        }
      }
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Ошибка загрузки данных')
    } finally {
      setLoading(false)
    }
  }

  const handleAttach = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedDoctorId) return

    setError('')
    setSuccess('')
    try {
      await attachmentsApi.attachToDoctor({
        doctor_id: selectedDoctorId,
        notes: notes || undefined
      })
      setSuccess('Вы успешно прикреплены к врачу')
      setShowAttachForm(false)
      setSelectedDoctorId(null)
      setNotes('')
      await loadData()
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Ошибка прикрепления к врачу')
    }
  }

  const handleTransfer = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedDoctorId || !attachment) return

    setError('')
    setSuccess('')
    try {
      await attachmentsApi.transferToAnotherDoctor(attachment.id, {
        doctor_id: selectedDoctorId,
        notes: notes || undefined,
        reason: reason || undefined
      })
      setSuccess('Вы успешно переведены к другому врачу')
      setShowTransferForm(false)
      setSelectedDoctorId(null)
      setNotes('')
      setReason('')
      await loadData()
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Ошибка перевода')
    }
  }

  const handleDetach = async () => {
    if (!attachment) return
    if (!window.confirm('Вы уверены, что хотите открепиться от врача?')) return

    setError('')
    setSuccess('')
    try {
      await attachmentsApi.detachFromDoctor(attachment.id, 'Пациент запросил открепление')
      setSuccess('Вы успешно откреплены от врача')
      setAttachment(null)
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Ошибка открепления')
    }
  }

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="text-center">Загрузка...</div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
      <div className="px-4 py-6 sm:px-0">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">Мой врач</h1>

        {error && (
          <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-4 bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded">
            {success}
          </div>
        )}

        {attachment ? (
          <div className="bg-white shadow overflow-hidden sm:rounded-lg mb-6">
            <div className="px-4 py-5 sm:px-6">
              <h3 className="text-lg leading-6 font-medium text-gray-900">
                Текущее прикрепление
              </h3>
            </div>
            <div className="border-t border-gray-200 px-4 py-5 sm:p-6">
              <dl className="grid grid-cols-1 gap-x-4 gap-y-8 sm:grid-cols-2">
                <div className="sm:col-span-1">
                  <dt className="text-sm font-medium text-gray-500">Врач</dt>
                  <dd className="mt-1 text-sm text-gray-900">
                    {attachment.doctor.full_name || attachment.doctor.username}
                  </dd>
                </div>
                <div className="sm:col-span-1">
                  <dt className="text-sm font-medium text-gray-500">Специализация</dt>
                  <dd className="mt-1 text-sm text-gray-900">
                    {attachment.doctor.specialization || 'Не указано'}
                  </dd>
                </div>
                <div className="sm:col-span-1">
                  <dt className="text-sm font-medium text-gray-500">Прикреплен с</dt>
                  <dd className="mt-1 text-sm text-gray-900">
                    {new Date(attachment.attached_at).toLocaleDateString()}
                  </dd>
                </div>
                <div className="sm:col-span-1">
                  <dt className="text-sm font-medium text-gray-500">Статус</dt>
                  <dd className="mt-1 text-sm text-gray-900">
                    <span className="px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
                      {attachment.status === 'active' ? 'Активен' : 
                       attachment.status === 'detached' ? 'Откреплен' : 
                       attachment.status === 'transferred' ? 'Переведен' : attachment.status}
                    </span>
                  </dd>
                </div>
                {attachment.notes && (
                  <div className="sm:col-span-2">
                    <dt className="text-sm font-medium text-gray-500">Заметки</dt>
                    <dd className="mt-1 text-sm text-gray-900">{attachment.notes}</dd>
                  </div>
                )}
              </dl>
              <div className="mt-6 flex space-x-3">
                <button
                  onClick={() => setShowTransferForm(!showTransferForm)}
                  className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700"
                >
                  Перевестись к другому врачу
                </button>
                <button
                  onClick={handleDetach}
                  className="inline-flex items-center px-4 py-2 border border-red-300 text-sm font-medium rounded-md text-red-700 bg-white hover:bg-red-50"
                >
                  Открепиться
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-white shadow sm:rounded-lg mb-6">
            <div className="px-4 py-5 sm:p-6">
              <h3 className="text-lg leading-6 font-medium text-gray-900">
                Вы не прикреплены к врачу
              </h3>
              <div className="mt-2 max-w-xl text-sm text-gray-500">
                <p>Прикрепитесь к врачу для постоянного медицинского обслуживания.</p>
              </div>
              <div className="mt-5">
                <button
                  onClick={() => setShowAttachForm(true)}
                  className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700"
                >
                  Прикрепиться к врачу
                </button>
              </div>
            </div>
          </div>
        )}

        {showAttachForm && (
          <div className="bg-white shadow sm:rounded-lg mb-6">
            <div className="px-4 py-5 sm:p-6">
              <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
                Прикрепиться к врачу
              </h3>
              <form onSubmit={handleAttach} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Выберите врача
                  </label>
                  <select
                    value={selectedDoctorId || ''}
                    onChange={(e) => setSelectedDoctorId(Number(e.target.value))}
                    required
                    className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
                  >
                    <option value="">Выберите врача</option>
                    {doctors.map((doctor) => (
                      <option key={doctor.id} value={doctor.id}>
                        {doctor.full_name || doctor.username} - {doctor.specialization || 'Общая'}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Заметки (необязательно)
                  </label>
                  <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    rows={3}
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                  />
                </div>
                <div className="flex space-x-3">
                  <button
                    type="submit"
                    className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700"
                  >
                    Прикрепиться
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowAttachForm(false)
                      setSelectedDoctorId(null)
                      setNotes('')
                    }}
                    className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
                  >
                    Отмена
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {showTransferForm && attachment && (
          <div className="bg-white shadow sm:rounded-lg mb-6">
            <div className="px-4 py-5 sm:p-6">
              <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
                Перевестись к другому врачу
              </h3>
              <form onSubmit={handleTransfer} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Выберите нового врача
                  </label>
                  <select
                    value={selectedDoctorId || ''}
                    onChange={(e) => setSelectedDoctorId(Number(e.target.value))}
                    required
                    className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
                  >
                    <option value="">Выберите врача</option>
                    {doctors
                      .filter((d) => d.id !== attachment.doctor_id)
                      .map((doctor) => (
                        <option key={doctor.id} value={doctor.id}>
                          {doctor.full_name || doctor.username} - {doctor.specialization || 'Общая'}
                        </option>
                      ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Причина перевода
                  </label>
                  <textarea
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    rows={2}
                    placeholder="Например: нужна другая специализация"
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Заметки (необязательно)
                  </label>
                  <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    rows={2}
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                  />
                </div>
                <div className="flex space-x-3">
                  <button
                    type="submit"
                    className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700"
                  >
                    Перевестись
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowTransferForm(false)
                      setSelectedDoctorId(null)
                      setNotes('')
                      setReason('')
                    }}
                    className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
                  >
                    Отмена
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default MyAttachment

