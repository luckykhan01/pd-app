import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { useAuthStore } from './store/authStore'
import Layout from './components/Layout'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import Items from './pages/Items'
import Appointments from './pages/Appointments'
import DoctorAppointments from './pages/DoctorAppointments'
import MyAttachment from './pages/MyAttachment'
import MyPatients from './pages/MyPatients'

function App() {
  const { token, user } = useAuthStore()

  return (
    <Router>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={token ? <Navigate to="/dashboard" /> : <Navigate to="/login" />} />
          <Route path="login" element={!token ? <Login /> : <Navigate to="/dashboard" />} />
          <Route path="register" element={!token ? <Register /> : <Navigate to="/dashboard" />} />
          <Route path="dashboard" element={token ? <Dashboard /> : <Navigate to="/login" />} />
          <Route path="items" element={token ? <Items /> : <Navigate to="/login" />} />
          <Route path="appointments" element={token && user?.role === 'patient' ? <Appointments /> : <Navigate to="/login" />} />
          <Route path="my-attachment" element={token && user?.role === 'patient' ? <MyAttachment /> : <Navigate to="/login" />} />
          <Route path="doctor-appointments" element={token && user?.role === 'doctor' ? <DoctorAppointments /> : <Navigate to="/login" />} />
          <Route path="my-patients" element={token && user?.role === 'doctor' ? <MyPatients /> : <Navigate to="/login" />} />
          <Route path="*" element={<Navigate to="/" />} />
        </Route>
      </Routes>
    </Router>
  )
}

export default App

