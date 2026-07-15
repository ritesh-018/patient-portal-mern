import { useState, useEffect } from 'react'
import axios from 'axios'
import { motion } from 'framer-motion'
import DoctorLayout from '../components/DoctorLayout'

function DoctorPatients() {
  const [patients, setPatients] = useState([])
  const [loading, setLoading] = useState(true)

  const token = localStorage.getItem('doctorToken')

  useEffect(() => {
    const fetchPatients = async () => {
      try {
        const response = await axios.get('http://localhost:5000/api/doctors/patients', {
          headers: { Authorization: `Bearer ${token}` },
        })
        setPatients(response.data.patients)
      } catch (err) {
        console.log(err)
      } finally {
        setLoading(false)
      }
    }
    fetchPatients()
  }, [])

  return (
    <DoctorLayout>
      <div className="mb-6">
        <h1 className="text-xl font-bold text-gray-800">Patients</h1>
        <p className="text-gray-500 text-sm">All registered patients</p>
      </div>

      {loading ? (
        <p className="text-gray-500">Loading...</p>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-gray-500 text-left">
              <tr>
                <th className="px-5 py-3 font-medium">Name</th>
                <th className="px-5 py-3 font-medium">Email</th>
                <th className="px-5 py-3 font-medium">Joined</th>
              </tr>
            </thead>
            <tbody>
              {patients.map((p) => (
                <motion.tr
                  key={p._id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="border-t border-gray-100"
                >
                  <td className="px-5 py-3 text-gray-800">{p.name}</td>
                  <td className="px-5 py-3 text-gray-600">{p.email}</td>
                  <td className="px-5 py-3 text-gray-600">
                    {new Date(p.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </DoctorLayout>
  )
}

export default DoctorPatients