import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import { Calendar, FileText, Pill } from 'lucide-react'
import DashboardLayout from '../components/DashboardLayout'

function Dashboard() {
  const navigate = useNavigate()
  const [name, setName] = useState('')

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = localStorage.getItem('token')
        const response = await axios.get('http://localhost:5000/api/auth/profile', {
          headers: { Authorization: `Bearer ${token}` },
        })
        setName(response.data.patient.name)
      } catch (err) {
        console.log(err)
      }
    }
    fetchProfile()
  }, [])

  const quickLinks = [
    { icon: Calendar, label: 'Appointments', path: '/appointments', gradient: 'from-indigo-500 to-purple-600' },
    { icon: Pill, label: 'Prescriptions', path: '/prescriptions', gradient: 'from-pink-500 to-rose-500' },
    { icon: FileText, label: 'Medical Reports', path: '/medical-reports', gradient: 'from-blue-500 to-cyan-500' },
  ]

  return (
    <DashboardLayout>
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-indigo-600 to-purple-700 rounded-2xl p-5 sm:p-8 text-white mb-6 sm:mb-8 relative overflow-hidden shadow-xl shadow-indigo-200"
      >
        <motion.div
          className="absolute -top-10 -right-10 w-40 h-40 bg-white/10 rounded-full"
          animate={{ scale: [1, 1.1, 1] }}
          transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
        />
        <h1 className="text-xl sm:text-2xl font-bold mb-1 relative z-10">
          Welcome back{name ? `, ${name}` : ''} 👋
        </h1>
        <p className="text-indigo-100 text-sm sm:text-base relative z-10">
          Here's an overview of your health activity.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-5">
        {quickLinks.map((link, index) => {
          const Icon = link.icon
          return (
            <motion.div
              key={link.label}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + index * 0.1 }}
              whileHover={{ y: -6, scale: 1.02 }}
              onClick={() => navigate(link.path)}
              className={`bg-gradient-to-br ${link.gradient} rounded-2xl p-4 sm:p-5 text-white shadow-lg cursor-pointer relative overflow-hidden`}
            >
              <div className="absolute -bottom-6 -right-6 w-24 h-24 bg-white/10 rounded-full" />
              <div className="bg-white/20 w-10 h-10 rounded-xl flex items-center justify-center mb-3 relative z-10">
                <Icon size={20} className="text-white" />
              </div>
              <p className="font-semibold relative z-10">{link.label}</p>
              <p className="text-white/80 text-sm relative z-10">View and manage</p>
            </motion.div>
          )
        })}
      </div>
    </DashboardLayout>
  )
}

export default Dashboard