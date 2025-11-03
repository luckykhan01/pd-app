import { Link } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'

function HomePage() {
  const { token } = useAuthStore()

  // Если пользователь уже авторизован, показываем приветствие
  if (token) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="text-center">
            <h1 className="text-5xl font-extrabold text-gray-900 mb-6">
              Добро пожаловать в MedLink
            </h1>
            <p className="text-xl text-gray-600 mb-8">
              Система записи к врачу и управления медицинскими приемами
            </p>
            <Link
              to="/dashboard"
              className="inline-flex items-center px-8 py-3 border border-transparent text-base font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              Перейти в личный кабинет
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-blue-50">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-16 text-center">
          <h1 className="text-5xl md:text-6xl font-extrabold text-gray-900 mb-6">
            MedLink
          </h1>
          <p className="mt-6 text-2xl md:text-3xl text-gray-600 max-w-3xl mx-auto">
            Современная система записи к врачу
          </p>
          <p className="mt-4 text-xl text-gray-500 max-w-2xl mx-auto">
            Записывайтесь на прием, прикрепляйтесь к врачам и управляйте своими медицинскими визитами
          </p>
          
          <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/login"
              className="inline-flex items-center justify-center px-8 py-3 border border-transparent text-base font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 shadow-lg transform transition hover:scale-105"
            >
              Войти
            </Link>
            <Link
              to="/register"
              className="inline-flex items-center justify-center px-8 py-3 border-2 border-indigo-600 text-base font-medium rounded-md text-indigo-600 bg-white hover:bg-indigo-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 shadow-lg transform transition hover:scale-105"
            >
              Зарегистрироваться
            </Link>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Возможности системы
            </h2>
            <p className="text-xl text-gray-600">
              Все что нужно для удобного управления медицинскими визитами
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Feature 1 */}
            <div className="bg-gradient-to-br from-indigo-50 to-indigo-100 rounded-xl p-8 shadow-lg hover:shadow-xl transition-shadow">
              <div className="flex items-center justify-center w-16 h-16 bg-indigo-600 rounded-full mb-6 mx-auto">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4 text-center">
                Запись на прием
              </h3>
              <p className="text-gray-700 text-center">
                Легко записывайтесь к любому врачу на удобное для вас время. 
                Отменяйте и перезаписывайтесь при необходимости.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-8 shadow-lg hover:shadow-xl transition-shadow">
              <div className="flex items-center justify-center w-16 h-16 bg-blue-600 rounded-full mb-6 mx-auto">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4 text-center">
                Прикрепление к врачу
              </h3>
              <p className="text-gray-700 text-center">
                Прикрепитесь к постоянному врачу для регулярного медицинского обслуживания. 
                Легко переводитесь к другому врачу при необходимости.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl p-8 shadow-lg hover:shadow-xl transition-shadow">
              <div className="flex items-center justify-center w-16 h-16 bg-purple-600 rounded-full mb-6 mx-auto">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                </svg>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4 text-center">
                История изменений
              </h3>
              <p className="text-gray-700 text-center">
                Полная история всех записей и изменений. Врачи видят все действия пациентов, 
                включая отмененные записи.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* For Patients Section */}
      <div className="py-24 bg-gradient-to-r from-indigo-600 to-blue-600">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center text-white mb-12">
            <h2 className="text-4xl font-bold mb-4">
              Для пациентов
            </h2>
            <p className="text-xl text-indigo-100 max-w-2xl mx-auto">
              Управляйте своими медицинскими визитами в одном месте
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            <div className="bg-white rounded-lg p-6 shadow-xl">
              <div className="flex items-center mb-4">
                <div className="flex-shrink-0 w-10 h-10 bg-indigo-600 rounded-full flex items-center justify-center">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <h3 className="ml-3 text-lg font-semibold text-gray-900">
                  Записывайтесь онлайн
                </h3>
              </div>
              <p className="text-gray-600">
                Выбирайте врача, дату и время приема. Все в несколько кликов.
              </p>
            </div>

            <div className="bg-white rounded-lg p-6 shadow-xl">
              <div className="flex items-center mb-4">
                <div className="flex-shrink-0 w-10 h-10 bg-indigo-600 rounded-full flex items-center justify-center">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                </div>
                <h3 className="ml-3 text-lg font-semibold text-gray-900">
                  Прикрепляйтесь к врачу
                </h3>
              </div>
              <p className="text-gray-600">
                Выберите своего постоянного врача для регулярного обслуживания.
              </p>
            </div>

            <div className="bg-white rounded-lg p-6 shadow-xl">
              <div className="flex items-center mb-4">
                <div className="flex-shrink-0 w-10 h-10 bg-indigo-600 rounded-full flex items-center justify-center">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <h3 className="ml-3 text-lg font-semibold text-gray-900">
                  Отменяйте и перезаписывайтесь
                </h3>
              </div>
              <p className="text-gray-600">
                Случайно ошиблись? Легко отмените запись и выберите новое время.
              </p>
            </div>

            <div className="bg-white rounded-lg p-6 shadow-xl">
              <div className="flex items-center mb-4">
                <div className="flex-shrink-0 w-10 h-10 bg-indigo-600 rounded-full flex items-center justify-center">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                </div>
                <h3 className="ml-3 text-lg font-semibold text-gray-900">
                  Просматривайте историю
                </h3>
              </div>
              <p className="text-gray-600">
                Все ваши записи и изменения хранятся в одном месте.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* For Doctors Section */}
      <div className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Для врачей
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Управляйте записями пациентов и отслеживайте их историю
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            <div className="border-2 border-gray-200 rounded-lg p-6 hover:border-indigo-500 transition-colors">
              <h3 className="text-xl font-bold text-gray-900 mb-3">
                Все записи в одном месте
              </h3>
              <p className="text-gray-600 mb-4">
                Просматривайте все записи пациентов, включая отмененные записи. 
                Фильтруйте по статусу для удобства.
              </p>
            </div>

            <div className="border-2 border-gray-200 rounded-lg p-6 hover:border-indigo-500 transition-colors">
              <h3 className="text-xl font-bold text-gray-900 mb-3">
                Прикрепленные пациенты
              </h3>
              <p className="text-gray-600 mb-4">
                Смотрите список всех пациентов, прикрепленных к вам, 
                и полную историю их изменений.
              </p>
            </div>

            <div className="border-2 border-gray-200 rounded-lg p-6 hover:border-indigo-500 transition-colors">
              <h3 className="text-xl font-bold text-gray-900 mb-3">
                История действий
              </h3>
              <p className="text-gray-600 mb-4">
                Отслеживайте все действия пациентов: создание записей, 
                отмены, перезаписи и изменения прикрепления.
              </p>
            </div>

            <div className="border-2 border-gray-200 rounded-lg p-6 hover:border-indigo-500 transition-colors">
              <h3 className="text-xl font-bold text-gray-900 mb-3">
                Полная информация
              </h3>
              <p className="text-gray-600 mb-4">
                Получайте всю необходимую информацию о пациентах: 
                контакты, заметки, история визитов.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="py-16 bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">
            Готовы начать?
          </h2>
          <p className="text-xl text-gray-300 mb-8">
            Присоединяйтесь к MedLink уже сегодня
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/register"
              className="inline-flex items-center justify-center px-8 py-3 border border-transparent text-base font-medium rounded-md text-gray-900 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-white shadow-lg transform transition hover:scale-105"
            >
              Зарегистрироваться бесплатно
            </Link>
            <Link
              to="/login"
              className="inline-flex items-center justify-center px-8 py-3 border-2 border-white text-base font-medium rounded-md text-white hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-white shadow-lg transform transition hover:scale-105"
            >
              Уже есть аккаунт? Войти
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

export default HomePage

