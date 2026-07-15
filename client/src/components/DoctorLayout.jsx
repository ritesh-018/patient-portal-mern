import { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import axios from 'axios'
import { Stethoscope, LayoutDashboard, Calendar, Users, Pill, FileText, User, Settings, LogOut } from 'lucide-react'

function DoctorLayout({ children }) {
  const navigate = useNavigate()
  const location = useLocation()
  const [profileImage, setProfileImage] = useState('')

  useEffect(() => {
    const fetchImage = async () => {
      try {
        const token = localStorage.getItem('doctorToken')
        const response = await axios.get('http://localhost:5000/api/doctors/profile', {
          headers: { Authorization: `Bearer ${token}` },
        })
        setProfileImage(response.data.doctor.profileImage)
      } catch (err) {
        console.log(err)
      }
    }
    fetchImage()
  }, [])

  const menuItems = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/doctor/dashboard' },
    { icon: Calendar, label: 'Appointments', path: '/doctor/appointments' },
    { icon: Users, label: 'Patients', path: '/doctor/patients' },
    { icon: Pill, label: 'Prescriptions', path: '/doctor/prescriptions' },
    { icon: FileText, label: 'Reports', path: '/doctor/reports' },
    { icon: User, label: 'Profile', path: '/doctor/profile' },
    { icon: Settings, label: 'Settings', path: '/doctor/settings' },
  ]

  const handleLogout = () => {
    localStorage.removeItem('doctorToken')
    navigate('/doctor/login')
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <aside className="w-64 bg-slate-900 text-white flex flex-col py-5">
        <div className="flex items-center gap-2 px-5 mb-8">
          <div className="bg-indigo-600 p-2 rounded-lg">
            <Stethoscope size={20} />
          </div>
          <div>
            <p className="font-bold text-sm leading-tight">MediCare</p>
            <p className="text-xs text-slate-400 leading-tight">Doctor Portal</p>
          </div>
        </div>

        <nav className="flex-1 px-3 space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon
            const isActive = location.pathname === item.path
            return (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                  isActive ? 'bg-indigo-600 text-white' : 'text-slate-300 hover:bg-slate-800'
                }`}
              >
                <Icon size={20} />
                <span>{item.label}</span>
              </button>
            )
          })}
        </nav>

        <div className="px-3">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-slate-300 hover:bg-slate-800 transition-colors"
          >
            <LogOut size={20} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col">
        <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-end">
          {profileImage ? (
            <img
              src={`http://localhost:5000${profileImage}`}
              alt="Profile"
              className="w-9 h-9 rounded-full object-cover ring-2 ring-indigo-100"
            />
          ) : (
            <div className="w-9 h-9 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-medium text-sm">
              ?
            </div>
          )}
        </header>

        <main className="flex-1 p-6">
          {children}
        </main>
      </div>
    </div>
  )
}

export default DoctorLayout