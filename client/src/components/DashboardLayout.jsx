import { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import axios from 'axios'
import {
  Stethoscope, LayoutDashboard, User, Calendar,
  FileText, Pill, Settings, LogOut,
  ChevronLeft, ChevronRight, Menu, X
} from 'lucide-react'

function DashboardLayout({ children }) {
  const navigate = useNavigate()
  const location = useLocation()
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [showLogoutModal, setShowLogoutModal] = useState(false)
  const [profileImage, setProfileImage] = useState('')

  useEffect(() => {
    const fetchImage = async () => {
      try {
        const token = localStorage.getItem('token')
        const response = await axios.get('http://localhost:5000/api/auth/profile', {
          headers: { Authorization: `Bearer ${token}` },
        })
        setProfileImage(response.data.patient.profileImage)
      } catch (err) {
        console.log(err)
      }
    }
    fetchImage()
  }, [])

  const menuItems = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard' },
    { icon: User, label: 'Profile', path: '/profile' },
    { icon: Calendar, label: 'Appointments', path: '/appointments' },
    { icon: FileText, label: 'Medical Reports', path: '/medical-reports' },
    { icon: Pill, label: 'Prescriptions', path: '/prescriptions' },
    { icon: Settings, label: 'Settings', path: '/settings' },
  ]

  const confirmLogout = () => {
    localStorage.removeItem('token')
    navigate('/login')
  }

  const handleNavigate = (path) => {
    navigate(path)
    setMobileOpen(false)
  }

  const SidebarContent = (
    <>
      <div className="flex items-center gap-2 px-5 mb-8">
        <div className="bg-indigo-600 p-2 rounded-lg flex-shrink-0">
          <Stethoscope size={20} />
        </div>
        {!collapsed && (
          <div>
            <p className="font-bold text-sm leading-tight">MediCare</p>
            <p className="text-xs text-slate-400 leading-tight">Patient Portal</p>
          </div>
        )}
      </div>

      <nav className="flex-1 px-3 space-y-1">
        {menuItems.map((item) => {
          const Icon = item.icon
          const isActive = location.pathname === item.path
          return (
            <button
              key={item.path}
              onClick={() => handleNavigate(item.path)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all ${
                isActive
                  ? 'bg-indigo-600/90 text-white shadow-lg shadow-indigo-600/30'
                  : 'text-slate-300 hover:bg-white/10'
              }`}
            >
              <Icon size={20} className="flex-shrink-0" />
              {!collapsed && <span>{item.label}</span>}
            </button>
          )
        })}
      </nav>

      <div className="px-3">
        <button
          onClick={() => setShowLogoutModal(true)}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-slate-300 hover:bg-white/10 transition-all"
        >
          <LogOut size={20} className="flex-shrink-0" />
          {!collapsed && <span>Logout</span>}
        </button>
      </div>
    </>
  )

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50 to-purple-50 flex">

      <motion.aside
        animate={{ width: collapsed ? 80 : 260 }}
        transition={{ duration: 0.25 }}
        className="hidden md:flex bg-slate-900/80 backdrop-blur-xl border-r border-white/10 text-white flex-col py-5 relative"
      >
        {SidebarContent}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="absolute -right-3 top-8 bg-indigo-600 rounded-full p-1 hover:bg-indigo-700 transition-colors shadow-lg"
        >
          {collapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
        </button>
      </motion.aside>

      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 bg-black/50 z-40 md:hidden"
            />
            <motion.aside
              initial={{ x: -260 }}
              animate={{ x: 0 }}
              exit={{ x: -260 }}
              transition={{ duration: 0.25 }}
              className="fixed top-0 left-0 h-full w-64 bg-slate-900 text-white flex flex-col py-5 z-50 md:hidden"
            >
              <button
                onClick={() => setMobileOpen(false)}
                className="absolute top-4 right-4 text-slate-400"
              >
                <X size={22} />
              </button>
              {SidebarContent}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <div className="flex-1 flex flex-col min-w-0">

        <header className="bg-white/70 backdrop-blur-md border-b border-white/40 px-3 sm:px-6 py-4 flex items-center justify-between gap-2 sm:gap-4">
          <button
            onClick={() => setMobileOpen(true)}
            className="md:hidden text-gray-600"
          >
            <Menu size={22} />
          </button>

          <div className="text-gray-500 text-sm whitespace-nowrap flex-1">
            {menuItems.find((item) => item.path === location.pathname)?.label || 'Dashboard'}
          </div>

          <div className="flex items-center gap-2 sm:gap-4">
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
          </div>
        </header>

        <main className="flex-1 p-3 sm:p-6 overflow-x-hidden">
          {children}
        </main>
      </div>

      {showLogoutModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-xl p-6 w-full max-w-xs text-center"
          >
            <div className="bg-amber-100 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3">
              <LogOut size={22} className="text-amber-600" />
            </div>
            <h3 className="font-bold text-gray-800 mb-1">Logout</h3>
            <p className="text-gray-500 text-sm mb-5">Are you sure you want to logout?</p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowLogoutModal(false)}
                className="flex-1 py-2 rounded-xl border border-gray-300 text-gray-700 hover:bg-gray-50 transition-colors text-sm font-medium"
              >
                Cancel
              </button>
              <button
                onClick={confirmLogout}
                className="flex-1 py-2 rounded-xl bg-red-600 text-white hover:bg-red-700 transition-colors text-sm font-medium"
              >
                Logout
              </button>
            </div>
          </motion.div>
        </div>
      )}

    </div>
  )
}

export default DashboardLayout