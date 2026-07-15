import { useState, useEffect } from 'react'
import axios from 'axios'
import { motion } from 'framer-motion'
import { Calendar, Clock } from 'lucide-react'
import DoctorLayout from '../components/DoctorLayout'

function DoctorAppointments() {
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)

  const token = localStorage.getItem('doctorToken')

  const fetchAppointments = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/appointments/doctor/all', {
        headers: { Authorization: `Bearer ${token}` },
      })
      setAppointments(response.data.appointments)
    } catch (err) {
      console.log(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchAppointments()
  }, [])

  const handleStatusChange = async (id, status) => {
    try {
      await axios.put(
        `http://localhost:5000/api/appointments/${id}/status`,
        { status },
        { headers: { Authorization: `Bearer ${token}` } }
      )
      fetchAppointments()
    } catch (err) {
      console.log(err)
    }
  }

  return (
    <DoctorLayout>
      <div className="mb-6">
        <h1 className="text-xl font-bold text-gray-800">Appointments</h1>
        <p className="text-gray-500 text-sm">Manage your patient appointments</p>
      </div>

      {loading ? (
        <p className="text-gray-500">Loading...</p>
      ) : appointments.length === 0 ? (
        <p className="text-gray-500 text-sm">No appointments yet.</p>
      ) : (
        <div className="space-y-3">
          {appointments.map((appt) => (
            <motion.div
              key={appt._id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white border border-gray-200 rounded-xl p-4 flex items-center justify-between"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold">
                  {appt.patient?.name?.charAt(0) || 'P'}
                </div>
                <div>
                  <p className="font-medium text-gray-800">{appt.patient?.name}</p>
                  <p className="text-gray-500 text-sm">{appt.patient?.email}</p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="text-sm text-gray-600 flex items-center gap-1">
                  <Calendar size={16} />
                  {new Date(appt.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                </div>
                <div className="text-sm text-gray-600 flex items-center gap-1">
                  <Clock size={16} />
                  {appt.time}
                </div>

                <select
                  value={appt.status}
                  onChange={(e) => handleStatusChange(appt._id, e.target.value)}
                  className="text-sm border border-gray-300 rounded-lg px-2 py-1"
                >
                  <option value="upcoming">Upcoming</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </DoctorLayout>
  )
}

export default DoctorAppointments