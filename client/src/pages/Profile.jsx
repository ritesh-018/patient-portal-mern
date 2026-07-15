import { useState, useEffect } from 'react'
import axios from 'axios'
import { motion } from 'framer-motion'
import { User, Mail, Calendar } from 'lucide-react'
import DashboardLayout from '../components/DashboardLayout'

function Profile() {
  const [patient, setPatient] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = localStorage.getItem('token')
        const response = await axios.get('http://localhost:5000/api/auth/profile', {
          headers: { Authorization: `Bearer ${token}` },
        })
        setPatient(response.data.patient)
      } catch (err) {
        setError('Failed to load profile')
      } finally {
        setLoading(false)
      }
    }
    fetchProfile()
  }, [])

  if (loading) {
    return (
      <DashboardLayout>
        <p className="text-gray-500 dark:text-gray-400">Loading profile...</p>
      </DashboardLayout>
    )
  }

  if (error) {
    return (
      <DashboardLayout>
        <p className="text-red-600">{error}</p>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout>
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 p-5 sm:p-8 max-w-2xl"
      >
        <div className="flex items-center gap-4 mb-8">
          <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-indigo-100 dark:bg-indigo-900/40 flex items-center justify-center text-indigo-700 dark:text-indigo-300 font-bold text-lg sm:text-xl flex-shrink-0">
            {patient.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <h1 className="text-lg sm:text-xl font-bold text-gray-800 dark:text-white">{patient.name}</h1>
            <p className="text-gray-500 dark:text-gray-400 text-sm">Patient</p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3 py-3 border-b border-gray-100 dark:border-slate-700">
            <div className="flex items-center gap-2 sm:w-32">
              <User size={18} className="text-gray-400" />
              <span className="text-gray-500 dark:text-gray-400 text-sm">Full name</span>
            </div>
            <span className="text-gray-800 dark:text-white font-medium">{patient.name}</span>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3 py-3 border-b border-gray-100 dark:border-slate-700">
            <div className="flex items-center gap-2 sm:w-32">
              <Mail size={18} className="text-gray-400" />
              <span className="text-gray-500 dark:text-gray-400 text-sm">Email</span>
            </div>
            <span className="text-gray-800 dark:text-white font-medium break-all">{patient.email}</span>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3 py-3">
            <div className="flex items-center gap-2 sm:w-32">
              <Calendar size={18} className="text-gray-400" />
              <span className="text-gray-500 dark:text-gray-400 text-sm">Joined on</span>
            </div>
            <span className="text-gray-800 dark:text-white font-medium">
              {new Date(patient.createdAt).toLocaleDateString('en-IN', {
                day: 'numeric', month: 'long', year: 'numeric',
              })}
            </span>
          </div>
        </div>
      </motion.div>
    </DashboardLayout>
  )
}

export default Profile