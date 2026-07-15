import { useState, useEffect } from 'react'
import axios from 'axios'
import { motion } from 'framer-motion'
import { Plus, Calendar, Clock, X } from 'lucide-react'
import DashboardLayout from '../components/DashboardLayout'

function Appointments() {
  const [appointments, setAppointments] = useState([])
  const [doctors, setDoctors] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('upcoming')
  const [showModal, setShowModal] = useState(false)
  const [doctorId, setDoctorId] = useState('')
  const [date, setDate] = useState('')
  const [time, setTime] = useState('')
  const [error, setError] = useState('')

  const token = localStorage.getItem('token')

  const fetchAppointments = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/appointments', {
        headers: { Authorization: `Bearer ${token}` },
      })
      setAppointments(response.data.appointments)
    } catch (err) {
      setError('Failed to load appointments')
    } finally {
      setLoading(false)
    }
  }

  const fetchDoctors = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/doctors/list')
      setDoctors(response.data.doctors)
    } catch (err) {
      console.log(err)
    }
  }

  useEffect(() => {
    fetchAppointments()
    fetchDoctors()
  }, [])

  const handleBook = async (e) => {
    e.preventDefault()
    try {
      await axios.post(
        'http://localhost:5000/api/appointments',
        { doctor: doctorId, date, time },
        { headers: { Authorization: `Bearer ${token}` } }
      )
      setShowModal(false)
      setDoctorId('')
      setDate('')
      setTime('')
      fetchAppointments()
    } catch (err) {
      setError('Failed to book appointment')
    }
  }

  const handleCancel = async (id) => {
    try {
      await axios.put(
        `http://localhost:5000/api/appointments/${id}/cancel`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      )
      fetchAppointments()
    } catch (err) {
      setError('Failed to cancel appointment')
    }
  }

  const filteredAppointments = appointments.filter((appt) => appt.status === activeTab)

  return (
    <DashboardLayout>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div>
          <h1 className="text-lg sm:text-xl font-bold text-gray-800 dark:text-white">Appointments</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm">Manage your appointments</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="bg-indigo-600 text-white px-4 py-2 rounded-xl flex items-center justify-center gap-2 text-sm font-medium hover:bg-indigo-700 transition-colors w-full sm:w-auto"
        >
          <Plus size={18} />
          Book appointment
        </button>
      </div>

      <div className="flex gap-1 sm:gap-2 mb-5 border-b border-gray-200 dark:border-slate-700 overflow-x-auto">
        {['upcoming', 'completed', 'cancelled'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-3 sm:px-4 py-2 text-sm font-medium capitalize border-b-2 whitespace-nowrap transition-colors ${
              activeTab === tab
                ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
                : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="text-gray-500 dark:text-gray-400">Loading...</p>
      ) : filteredAppointments.length === 0 ? (
        <p className="text-gray-500 dark:text-gray-400 text-sm">No {activeTab} appointments.</p>
      ) : (
        <div className="space-y-3">
          {filteredAppointments.map((appt) => (
            <motion.div
              key={appt._id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-indigo-100 dark:bg-indigo-900/40 flex items-center justify-center text-indigo-700 dark:text-indigo-300 font-bold flex-shrink-0">
                  {appt.doctor?.name?.charAt(0) || 'D'}
                </div>
                <div>
                  <p className="font-medium text-gray-800 dark:text-white">{appt.doctor?.name}</p>
                  <p className="text-gray-500 dark:text-gray-400 text-sm">{appt.doctor?.specialization}</p>
                </div>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-3 sm:gap-6 flex-wrap">
                <div className="text-sm text-gray-600 dark:text-gray-300 flex items-center gap-1">
                  <Calendar size={16} />
                  {new Date(appt.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-300 flex items-center gap-1">
                  <Clock size={16} />
                  {appt.time}
                </div>

                {appt.status === 'upcoming' && (
                  <button
                    onClick={() => handleCancel(appt._id)}
                    className="text-red-600 dark:text-red-400 text-sm font-medium hover:underline"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white dark:bg-slate-800 rounded-xl p-6 w-full max-w-sm"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-gray-800 dark:text-white">Book appointment</h3>
              <button onClick={() => setShowModal(false)}>
                <X size={20} className="text-gray-400 hover:text-gray-600" />
              </button>
            </div>

            {error && (
              <div className="bg-red-100 text-red-700 text-sm p-2 rounded mb-3">{error}</div>
            )}

            <form onSubmit={handleBook} className="space-y-3">
              <select
                value={doctorId}
                onChange={(e) => setDoctorId(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="">Select a doctor</option>
                {doctors.map((doc) => (
                  <option key={doc._id} value={doc._id}>
                    {doc.name} — {doc.specialization}
                  </option>
                ))}
              </select>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <input
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <button
                type="submit"
                className="w-full bg-indigo-600 text-white py-2.5 rounded-lg font-medium hover:bg-indigo-700 transition-colors"
              >
                Confirm booking
              </button>
            </form>
          </motion.div>
        </div>
      )}
    </DashboardLayout>
  )
}

export default Appointments