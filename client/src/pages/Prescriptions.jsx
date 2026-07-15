import { useState, useEffect } from 'react'
import axios from 'axios'
import { motion } from 'framer-motion'
import { Pill } from 'lucide-react'
import DashboardLayout from '../components/DashboardLayout'

function Prescriptions() {
  const [prescriptions, setPrescriptions] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const token = localStorage.getItem('token')

  useEffect(() => {
    const fetchPrescriptions = async () => {
      try {
        const response = await axios.get('http://localhost:5000/api/prescriptions', {
          headers: { Authorization: `Bearer ${token}` },
        })
        setPrescriptions(response.data.prescriptions)
      } catch (err) {
        setError('Failed to load prescriptions')
      } finally {
        setLoading(false)
      }
    }
    fetchPrescriptions()
  }, [])

  return (
    <DashboardLayout>
      <div className="mb-6">
        <h1 className="text-lg sm:text-xl font-bold text-gray-800">Prescriptions</h1>
        <p className="text-gray-500 text-sm">Prescriptions given to you by your doctors</p>
      </div>

      {loading ? (
        <p className="text-gray-500">Loading...</p>
      ) : error ? (
        <p className="text-red-600 text-sm">{error}</p>
      ) : prescriptions.length === 0 ? (
        <p className="text-gray-500 text-sm">No prescriptions yet.</p>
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
                <p className="text-gray-400 text-xs mt-1">
                  Prescribed by Dr. {p.doctor?.name || 'Unknown'}
                  {p.doctor?.specialization ? ` (${p.doctor.specialization})` : ''}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </DashboardLayout>
  )
}

export default Prescriptions