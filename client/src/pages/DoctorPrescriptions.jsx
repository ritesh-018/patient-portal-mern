import { useState, useEffect } from 'react'
import axios from 'axios'
import { motion } from 'framer-motion'
import { Plus, Pill, X } from 'lucide-react'
import DoctorLayout from '../components/DoctorLayout'

function DoctorPrescriptions() {
  const [prescriptions, setPrescriptions] = useState([])
  const [patients, setPatients] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [patientId, setPatientId] = useState('')
  const [medicineName, setMedicineName] = useState('')
  const [dosage, setDosage] = useState('')
  const [duration, setDuration] = useState('')
  const [error, setError] = useState('')

  const token = localStorage.getItem('doctorToken')

  const fetchData = async () => {
    try {
      const [presRes, patRes] = await Promise.all([
        axios.get('http://localhost:5000/api/prescriptions/doctor/all', {
          headers: { Authorization: `Bearer ${token}` },
        }),
        axios.get('http://localhost:5000/api/doctors/patients', {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ])
      setPrescriptions(presRes.data.prescriptions)
      setPatients(patRes.data.patients)
    } catch (err) {
      console.log(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const handleAdd = async (e) => {
    e.preventDefault()
    setError('')

    if (!patientId) {
      setError('Please select a patient')
      return
    }

    try {
      await axios.post(
        'http://localhost:5000/api/prescriptions',
        { patientId, medicineName, dosage, duration },
        { headers: { Authorization: `Bearer ${token}` } }
      )
      setShowModal(false)
      setPatientId('')
      setMedicineName('')
      setDosage('')
      setDuration('')
      fetchData()
    } catch (err) {
      setError('Failed to add prescription')
    }
  }

  return (
    <DoctorLayout>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div>
          <h1 className="text-xl font-bold text-gray-800">Prescriptions</h1>
          <p className="text-gray-500 text-sm">Write and manage patient prescriptions</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="bg-indigo-600 text-white px-4 py-2 rounded-xl flex items-center justify-center gap-2 text-sm font-medium hover:bg-indigo-700 transition-colors w-full sm:w-auto"
        >
          <Plus size={18} />
          Write prescription
        </button>
      </div>

      {loading ? (
        <p className="text-gray-500">Loading...</p>
      ) : prescriptions.length === 0 ? (
        <p className="text-gray-500 text-sm">No prescriptions written yet.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {prescriptions.map((p) => (
            <motion.div
              key={p._id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white border border-gray-200 rounded-xl p-4 sm:p-5 flex items-start gap-4"
            >
              <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center flex-shrink-0">
                <Pill size={20} className="text-purple-600" />
              </div>
              <div>
                <p className="font-medium text-gray-800">{p.medicineName}</p>
                <p className="text-gray-500 text-sm">{p.dosage} • {p.duration}</p>
                <p className="text-gray-400 text-xs mt-1">For {p.patient?.name || 'Unknown patient'}</p>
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
            className="bg-white rounded-xl p-6 w-full max-w-sm"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-gray-800">Write prescription</h3>
              <button onClick={() => setShowModal(false)}>
                <X size={20} className="text-gray-400 hover:text-gray-600" />
              </button>
            </div>

            {error && (
              <div className="bg-red-100 text-red-700 text-sm p-2 rounded mb-3">{error}</div>
            )}

            <form onSubmit={handleAdd} className="space-y-3">
              <select
                value={patientId}
                onChange={(e) => setPatientId(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-700"
              >
                <option value="">Select patient</option>
                {patients.map((p) => (
                  <option key={p._id} value={p._id}>{p.name} ({p.email})</option>
                ))}
              </select>
              <input
                type="text"
                placeholder="Medicine name"
                value={medicineName}
                onChange={(e) => setMedicineName(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <input
                type="text"
                placeholder="Dosage (e.g. 500mg twice a day)"
                value={dosage}
                onChange={(e) => setDosage(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <input
                type="text"
                placeholder="Duration (e.g. 7 days)"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <button
                type="submit"
                className="w-full bg-indigo-600 text-white py-2.5 rounded-lg font-medium hover:bg-indigo-700 transition-colors"
              >
                Save prescription
              </button>
            </form>
          </motion.div>
        </div>
      )}
    </DoctorLayout>
  )
}

export default DoctorPrescriptions