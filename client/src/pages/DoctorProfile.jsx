import { useState, useEffect } from 'react'
import axios from 'axios'
import { motion } from 'framer-motion'
import { User, Mail, Briefcase, Calendar } from 'lucide-react'
import DoctorLayout from '../components/DoctorLayout'

function DoctorProfile() {
  const [doctor, setDoctor] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = localStorage.getItem('doctorToken')
        const response = await axios.get('http://localhost:5000/api/doctors/profile', {
          headers: { Authorization: `Bearer ${token}` },
        })
        setDoctor(response.data.doctor)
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
      <DoctorLayout>
        <p className="text-gray-500">Loading profile...</p>
      </DoctorLayout>
    )
  }

  if (error) {
    return (
      <DoctorLayout>
        <p className="text-red-600">{error}</p>
      </DoctorLayout>
    )
  }

  return (
    <DoctorLayout>
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-xl border border-gray-200 p-5 sm:p-8 max-w-2xl"
      >
        <div className="flex items-center gap-4 mb-8">
          {doctor.profileImage ? (
            <img
              src={`http://localhost:5000${doctor.profileImage}`}
              alt="Profile"
              className="w-14 h-14 sm:w-16 sm:h-16 rounded-full object-cover flex-shrink-0"
            />
          ) : (
            <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold text-lg sm:text-xl flex-shrink-0">
              {doctor.name.charAt(0).toUpperCase()}
            </div>
          )}
          <div>
            <h1 className="text-lg sm:text-xl font-bold text-gray-800">Dr. {doctor.name}</h1>
            <p className="text-gray-500 text-sm">{doctor.specialization}</p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3 py-3 border-b border-gray-100">
            <div className="flex items-center gap-2 sm:w-32">
              <User size={18} className="text-gray-400" />
              <span className="text-gray-500 text-sm">Full name</span>
            </div>
            <span className="text-gray-800 font-medium">{doctor.name}</span>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3 py-3 border-b border-gray-100">
            <div className="flex items-center gap-2 sm:w-32">
              <Mail size={18} className="text-gray-400" />
              <span className="text-gray-500 text-sm">Email</span>
            </div>
            <span className="text-gray-800 font-medium break-all">{doctor.email}</span>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3 py-3 border-b border-gray-100">
            <div className="flex items-center gap-2 sm:w-32">
              <Briefcase size={18} className="text-gray-400" />
              <span className="text-gray-500 text-sm">Specialization</span>
            </div>
            <span className="text-gray-800 font-medium">{doctor.specialization}</span>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3 py-3">
            <div className="flex items-center gap-2 sm:w-32">
              <Calendar size={18} className="text-gray-400" />
              <span className="text-gray-500 text-sm">Joined on</span>
            </div>
            <span className="text-gray-800 font-medium">
              {new Date(doctor.createdAt).toLocaleDateString('en-IN', {
                day: 'numeric', month: 'long', year: 'numeric',
              })}
            </span>
          </div>
        </div>
      </motion.div>
    </DoctorLayout>
  )
}

export default DoctorProfile