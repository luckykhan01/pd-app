import { useState, useEffect } from 'react'
import { attachmentsApi, Attachment } from '../api/attachments'

function MyPatients() {
  const [attachments, setAttachments] = useState<Attachment[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [includeDetached, setIncludeDetached] = useState(false)
  const [selectedAttachment, setSelectedAttachment] = useState<Attachment | null>(null)
  const [showHistory, setShowHistory] = useState(false)

  useEffect(() => {
    loadAttachments()
  }, [includeDetached])

  const loadAttachments = async () => {
    setLoading(true)
    setError('')
    try {
      const data = await attachmentsApi.getMyPatients(includeDetached)
      setAttachments(data)
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Ошибка загрузки списка пациентов')
    } finally {
      setLoading(false)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800'
      case 'detached':
        return 'bg-red-100 text-red-800'
      case 'transferred':
        return 'bg-yellow-100 text-yellow-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const viewHistory = (attachment: Attachment) => {
    setSelectedAttachment(attachment)
    setShowHistory(true)
  }

  const handleExportPatients = async () => {
    try {
      const blob = await attachmentsApi.exportMyPatients(includeDetached)
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      const timestamp = new Date().toISOString().split('T')[0].replace(/-/g, '')
      a.download = `attached_patients_${timestamp}.json`
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)
    } catch (error) {
      alert('Ошибка при экспорте пациентов')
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
        <div className="flex justify-between items-center mb-6 flex-wrap gap-4">
          <h1 className="text-3xl font-bold text-gray-900">Мои прикрепленные пациенты</h1>
          <div className="flex items-center gap-4">
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={includeDetached}
                onChange={(e) => setIncludeDetached(e.target.checked)}
                className="rounded border-gray-300 text-indigo-600 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
              />
              <span className="ml-2 text-sm text-gray-700">Показать открепленных пациентов</span>
            </label>
            <button
              onClick={handleExportPatients}
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
            >
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              Скачать JSON пациентов
            </button>
          </div>
        </div>

        {error && (
          <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
            {error}
          </div>
        )}

        {attachments.length === 0 ? (
          <div className="bg-white shadow sm:rounded-lg">
            <div className="px-4 py-5 sm:p-6 text-center text-gray-500">
              Нет прикрепленных пациентов
            </div>
          </div>
        ) : (
          <div className="bg-white shadow overflow-hidden sm:rounded-md">
            <ul className="divide-y divide-gray-200">
              {attachments.map((attachment) => (
                <li key={attachment.id}>
                  <div className="px-4 py-4 sm:px-6 hover:bg-gray-50">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <p className="text-lg font-medium text-indigo-600 truncate">
                            {attachment.patient.full_name || attachment.patient.username}
                          </p>
                          <div className="ml-2 flex-shrink-0 flex">
                            <span
                              className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(
                                attachment.status
                              )}`}
                            >
                              {attachment.status === 'active' ? 'Активен' : 
                               attachment.status === 'detached' ? 'Откреплен' : 
                               attachment.status === 'transferred' ? 'Переведен' : attachment.status}
                            </span>
                          </div>
                        </div>
                        <div className="mt-2 sm:flex sm:justify-between">
                          <div className="sm:flex space-y-1 sm:space-y-0 sm:space-x-6">
                            <p className="flex items-center text-sm text-gray-500">
                              <svg
                                className="flex-shrink-0 mr-1.5 h-5 w-5 text-gray-400"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                                />
                              </svg>
                              {attachment.patient.email}
                            </p>
                            <p className="flex items-center text-sm text-gray-500">
                              <svg
                                className="flex-shrink-0 mr-1.5 h-5 w-5 text-gray-400"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                                />
                              </svg>
                              Прикреплен: {new Date(attachment.attached_at).toLocaleDateString()}
                            </p>
                            {attachment.detached_at && (
                              <p className="flex items-center text-sm text-gray-500">
                                <svg
                                  className="flex-shrink-0 mr-1.5 h-5 w-5 text-gray-400"
                                  fill="none"
                                  viewBox="0 0 24 24"
                                  stroke="currentColor"
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M6 18L18 6M6 6l12 12"
                                  />
                                </svg>
                                Откреплен: {new Date(attachment.detached_at).toLocaleDateString()}
                              </p>
                            )}
                          </div>
                        </div>
                        {attachment.notes && (
                          <div className="mt-2">
                            <p className="text-sm text-gray-600">
                              <span className="font-medium">Заметки:</span> {attachment.notes}
                            </p>
                          </div>
                        )}
                        <div className="mt-2">
                          <button
                            onClick={() => viewHistory(attachment)}
                            className="text-sm text-indigo-600 hover:text-indigo-900"
                          >
                            История изменений
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}

        {showHistory && selectedAttachment && (
          <div className="fixed z-10 inset-0 overflow-y-auto">
            <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
              <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity"></div>
              <span className="hidden sm:inline-block sm:align-middle sm:h-screen">&#8203;</span>
              <div className="inline-block align-bottom bg-white rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full sm:p-6">
                <div>
                  <div className="mt-3 text-center sm:mt-5">
                    <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
                      История прикрепления
                    </h3>
                    <div className="mt-2">
                      <p className="text-sm text-gray-700 mb-4">
                        Пациент: {selectedAttachment.patient.full_name || selectedAttachment.patient.username}
                      </p>
                      {selectedAttachment.history && selectedAttachment.history.length > 0 ? (
                        <div className="space-y-3">
                          {selectedAttachment.history.map((entry) => (
                            <div
                              key={entry.id}
                              className="text-left border border-gray-200 rounded-md p-3"
                            >
                              <div className="flex justify-between items-start">
                                <span className="text-sm font-medium text-gray-900">
                                  {entry.action === 'attached' ? 'Прикреплен' :
                                   entry.action === 'detached' ? 'Откреплен' :
                                   entry.action === 'transferred' ? 'Переведен' : entry.action}
                                </span>
                                <span className="text-xs text-gray-500">
                                  {new Date(entry.created_at).toLocaleString()}
                                </span>
                              </div>
                              {entry.reason && (
                                <p className="mt-1 text-sm text-gray-600">{entry.reason}</p>
                              )}
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-sm text-gray-500">История отсутствует</p>
                      )}
                    </div>
                  </div>
                </div>
                <div className="mt-5 sm:mt-6">
                  <button
                    type="button"
                    onClick={() => {
                      setShowHistory(false)
                      setSelectedAttachment(null)
                    }}
                    className="inline-flex justify-center w-full rounded-md border border-transparent shadow-sm px-4 py-2 bg-indigo-600 text-base font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:text-sm"
                  >
                    Закрыть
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

export default MyPatients

