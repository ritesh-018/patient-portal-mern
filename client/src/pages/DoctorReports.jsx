import { useState, useEffect } from 'react'
import axios from 'axios'
import { motion } from 'framer-motion'
import { Plus, Download, X, FileText } from 'lucide-react'
import DoctorLayout from '../components/DoctorLayout'

function DoctorReports() {
  const [patients, setPatients] = useState([])
  const [selectedPatientId, setSelectedPatientId] = useState('')
  const [reports, setReports] = useState([])
  const [loadingPatients, setLoadingPatients] = useState(true)
  const [loadingReports, setLoadingReports] = useState(false)
  const [showModal, setShowModal] = useState(false)
  const [reportName, setReportName] = useState('')
  const [file, setFile] = useState(null)
  const [error, setError] = useState('')
  const [uploading, setUploading] = useState(false)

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
        setLoadingPatients(false)
      }
    }
    fetchPatients()
  }, [])

  const fetchReports = async (patientId) => {
    if (!patientId) {
      setReports([])
      return
    }
    setLoadingReports(true)
    try {
      const response = await axios.get(`http://localhost:5000/api/reports/doctor/patient/${patientId}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      setReports(response.data.reports)
    } catch (err) {
      console.log(err)
    } finally {
      setLoadingReports(false)
    }
  }

  const handleSelectPatient = (e) => {
    const id = e.target.value
    setSelectedPatientId(id)
    fetchReports(id)
  }

  const handleUpload = async (e) => {
    e.preventDefault()
    setError('')

    if (!selectedPatientId) {
      setError('Please select a patient first')
      return
    }
    if (!file) {
      setError('Please select a file')
      return
    }

    const formData = new FormData()
    formData.append('patientId', selectedPatientId)
    formData.append('reportName', reportName)
    formData.append('file', file)

    setUploading(true)

    try {
      await axios.post('http://localhost:5000/api/reports/doctor', formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data',
        },
      })
      setShowModal(false)
      setReportName('')
      setFile(null)
      fetchReports(selectedPatientId)
    } catch (err) {
      setError('Failed to upload report')
    } finally {
      setUploading(false)
    }
  }

  const downloadReport = (fileUrl) => {
    window.open('http://localhost:5000' + fileUrl, '_blank')
  }

  return (
    <DoctorLayout>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div>
          <h1 className="text-xl font-bold text-gray-800">Medical reports</h1>
          <p className="text-gray-500 text-sm">View patient reports and share new ones</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="bg-indigo-600 text-white px-4 py-2 rounded-xl flex items-center justify-center gap-2 text-sm font-medium hover:bg-indigo-700 transition-colors w-full sm:w-auto"
        >
          <Plus size={18} />
          Upload for patient
        </button>
      </div>

      <div className="mb-5 max-w-sm">
        <label className="block text-sm font-medium text-gray-700 mb-1">Select patient</label>
        <select
          value={selectedPatientId}
          onChange={handleSelectPatient}
          disabled={loadingPatients}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-700"
        >
          <option value="">-- Select a patient --</option>
          {patients.map((p) => (
            <option key={p._id} value={p._id}>{p.name} ({p.email})</option>
          ))}
        </select>
      </div>

      {!selectedPatientId ? (
        <p className="text-gray-500 text-sm">Select a patient to view their reports.</p>
      ) : loadingReports ? (
        <p className="text-gray-500">Loading reports...</p>
      ) : reports.length === 0 ? (
        <p className="text-gray-500 text-sm">No reports for this patient yet.</p>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 overflow-x-auto">
          <table className="w-full text-sm min-w-[500px]">
            <thead className="bg-gray-50 text-gray-500 text-left">
              <tr>
                <th className="px-3 sm:px-5 py-3 font-medium">Report name</th>
                <th className="px-3 sm:px-5 py-3 font-medium">Uploaded by</th>
                <th className="px-3 sm:px-5 py-3 font-medium">Date</th>
                <th className="px-3 sm:px-5 py-3 font-medium">Action</th>
              </tr>
            </thead>
            <tbody>
              {reports.map((report, index) => (
                <motion.tr
                  key={report._id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className={`border-t border-gray-100 hover:bg-indigo-50/50 transition-colors ${
                    index % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'
                  }`}
                >
                  <td className="px-3 sm:px-5 py-3 text-gray-800 flex items-center gap-2">
                    <FileText size={16} className="text-indigo-500 flex-shrink-0" />
                    {report.reportName}
                  </td>
                  <td className="px-3 sm:px-5 py-3 text-gray-600">
                    {report.uploadedBy === 'doctor' ? `Dr. ${report.doctorName}` : 'Patient'}
                  </td>
                  <td className="px-3 sm:px-5 py-3 text-gray-600">
                    {new Date(report.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </td>
                  <td className="px-3 sm:px-5 py-3">
                    <button
                      onClick={() => downloadReport(report.fileUrl)}
                      className="text-indigo-600 font-medium flex items-center gap-1 hover:underline whitespace-nowrap"
                    >
                      <Download size={14} />
                      Download
                    </button>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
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
              <h3 className="font-bold text-gray-800">Upload report for patient</h3>
              <button onClick={() => setShowModal(false)}>
                <X size={20} className="text-gray-400 hover:text-gray-600" />
              </button>
            </div>

            {error && (
              <div className="bg-red-100 text-red-700 text-sm p-2 rounded mb-3">{error}</div>
            )}

            <form onSubmit={handleUpload} className="space-y-3">
              <select
                value={selectedPatientId}
                onChange={(e) => setSelectedPatientId(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-700"
              >
                <option value="">Select patient</option>
                {patients.map((p) => (
                  <option key={p._id} value={p._id}>{p.name} ({p.email})</option>
                ))}
              </select>
              <input
                type="text"
                placeholder="Report name"
                value={reportName}
                onChange={(e) => setReportName(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <input
                type="file"
                onChange={(e) => setFile(e.target.files[0])}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
              />
              <button
                type="submit"
                disabled={uploading}
                className="w-full bg-indigo-600 text-white py-2.5 rounded-xl font-medium hover:bg-indigo-700 transition-colors disabled:opacity-60"
              >
                {uploading ? 'Uploading...' : 'Upload report'}
              </button>
            </form>
          </motion.div>
        </div>
      )}
    </DoctorLayout>
  )
}

export default DoctorReports