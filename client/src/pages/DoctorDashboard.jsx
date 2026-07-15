import { useState, useEffect } from 'react'
import axios from 'axios'
import { motion } from 'framer-motion'
import { Calendar, Users, Clock } from 'lucide-react'
import DoctorLayout from '../components/DoctorLayout'

function DoctorDashboard() {
  const [appointments, setAppointments] = useState([])
  const [patients, setPatients] = useState([])
  const [name, setName] = useState('')
  const [loading, setLoading] = useState(true)

  const token = localStorage.getItem('doctorToken')

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [apptRes, patRes, profileRes] = await Promise.all([
          axios.get('http://localhost:5000/api/appointments/doctor/all', {
            headers: { Authorization: `Bearer ${token}` },
          }),
          axios.get('http://localhost:5000/api/doctors/patients', {
            headers: { Authorization: `Bearer ${token}` },
          }),
          axios.get('http://localhost:5000/api/doctors/profile', {
            headers: { Authorization: `Bearer ${token}` },
          }),
        ])
        setAppointments(apptRes.data.appointments)
        setPatients(patRes.data.patients)
        setName(profileRes.data.doctor.name)
      } catch (err) {
        console.log(err)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  const upcomingCount = appointments.filter((a) => a.status === 'upcoming').length

  return (
    <DoctorLayout>
      <div className="mb-6">
        <h1 className="text-xl font-bold text-gray-800">
          Welcome, Dr. {name || '...'} 👋
        </h1>
        <p className="text-gray-500 text-sm">Here's your practice overview</p>
      </div>

      {loading ? (
        <p className="text-gray-500">Loading...</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-xl p-5 border border-gray-200"
          >
            <div className="bg-indigo-100 w-10 h-10 rounded-lg flex items-center justify-center mb-3">
              <Calendar size={20} className="text-indigo-600" />
            </div>
            <p className="text-2xl font-bold text-gray-800">{upcomingCount}</p>
            <p className="text-gray-500 text-sm">Upcoming appointments</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white rounded-xl p-5 border border-gray-200"
          >
            <div className="bg-purple-100 w-10 h-10 rounded-lg flex items-center justify-center mb-3">
              <Users size={20} className="text-purple-600" />
            </div>
            <p className="text-2xl font-bold text-gray-800">{patients.length}</p>
            <p className="text-gray-500 text-sm">Total patients</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white rounded-xl p-5 border border-gray-200"
          >
            <div className="bg-blue-100 w-10 h-10 rounded-lg flex items-center justify-center mb-3">
              <Clock size={20} className="text-blue-600" />
            </div>
            <p className="text-2xl font-bold text-gray-800">{appointments.length}</p>
            <p className="text-gray-500 text-sm">Total appointments</p>
          </motion.div>
        </div>
      )}
    </DoctorLayout>
  )
}

export default DoctorDashboard