import { useState, useEffect } from 'react'
import axios from 'axios'
import { motion } from 'framer-motion'
import { Plus, Download, X, FileText } from 'lucide-react'
import DashboardLayout from '../components/DashboardLayout'

function MedicalReports() {
  const [reports, setReports] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [reportName, setReportName] = useState('')
  const [doctorName, setDoctorName] = useState('')
  const [file, setFile] = useState(null)
  const [error, setError] = useState('')
  const [uploading, setUploading] = useState(false)

  const token = localStorage.getItem('token')

  const fetchReports = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/reports', {
        headers: { Authorization: `Bearer ${token}` },
      })
      setReports(response.data.reports)
    } catch (err) {
      setError('Failed to load reports')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchReports()
  }, [])

  const handleUpload = async (e) => {
    e.preventDefault()
    setError('')

    if (!file) {
      setError('Please select a file')
      return
    }

    const formData = new FormData()
    formData.append('reportName', reportName)
    formData.append('doctorName', doctorName)
    formData.append('file', file)

    setUploading(true)

    try {
      await axios.post('http://localhost:5000/api/reports', formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data',
        },
      })
      setShowModal(false)
      setReportName('')
      setDoctorName('')
      setFile(null)
      fetchReports()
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
    <DashboardLayout>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div>
          <h1 className="text-lg sm:text-xl font-bold text-gray-800">Medical reports</h1>
          <p className="text-gray-500 text-sm">View and download your medical reports</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="bg-indigo-600 text-white px-4 py-2 rounded-xl flex items-center justify-center gap-2 text-sm font-medium hover:bg-indigo-700 hover:scale-105 transition-all w-full sm:w-auto"
        >
          <Plus size={18} />
          Upload report
        </button>
      </div>

      {loading ? (
        <p className="text-gray-500">Loading...</p>
      ) : reports.length === 0 ? (
        <p className="text-gray-500 text-sm">No reports uploaded yet.</p>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 overflow-x-auto">
          <table className="w-full text-sm min-w-[500px]">
            <thead className="bg-gray-50 text-gray-500 text-left">
              <tr>
                <th className="px-3 sm:px-5 py-3 font-medium">Report name</th>
                <th className="px-3 sm:px-5 py-3 font-medium">Doctor</th>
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
                  <td className="px-3 sm:px-5 py-3 text-gray-600">{report.doctorName}</td>
                  <td className="px-3 sm:px-5 py-3 text-gray-600">
                    {report.uploadedBy === 'doctor' ? 'Your doctor' : 'You'}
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
              <h3 className="font-bold text-gray-800">Upload report</h3>
              <button onClick={() => setShowModal(false)}>
                <X size={20} className="text-gray-400 hover:text-gray-600" />
              </button>
            </div>

            {error && (
              <div className="bg-red-100 text-red-700 text-sm p-2 rounded mb-3">{error}</div>
            )}

            <form onSubmit={handleUpload} className="space-y-3">
              <input
                type="text"
                placeholder="Report name"
                value={reportName}
                onChange={(e) => setReportName(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <input
                type="text"
                placeholder="Doctor name"
                value={doctorName}
                onChange={(e) => setDoctorName(e.target.value)}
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
    </DashboardLayout>
  )
}

export default MedicalReports