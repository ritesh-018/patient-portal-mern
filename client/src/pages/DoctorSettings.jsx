import { useState, useEffect } from 'react'
import axios from 'axios'
import { motion } from 'framer-motion'
import { User, Lock, Camera, Eye, EyeOff } from 'lucide-react'
import DoctorLayout from '../components/DoctorLayout'

function DoctorSettings() {
  const [name, setName] = useState('')
  const [specialization, setSpecialization] = useState('')
  const [profileMsg, setProfileMsg] = useState('')
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [showCurrentPassword, setShowCurrentPassword] = useState(false)
  const [showNewPassword, setShowNewPassword] = useState(false)
  const [passwordMsg, setPasswordMsg] = useState('')
  const [passwordError, setPasswordError] = useState('')
  const [imageFile, setImageFile] = useState(null)
  const [imageMsg, setImageMsg] = useState('')

  const token = localStorage.getItem('doctorToken')

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await axios.get('http://localhost:5000/api/doctors/profile', {
          headers: { Authorization: `Bearer ${token}` },
        })
        setName(response.data.doctor.name)
        setSpecialization(response.data.doctor.specialization)
      } catch (err) {
        console.log(err)
      }
    }
    fetchProfile()
  }, [])

  const handleProfileUpdate = async (e) => {
    e.preventDefault()
    setProfileMsg('')
    try {
      await axios.put(
        'http://localhost:5000/api/doctors/update-profile',
        { name, specialization },
        { headers: { Authorization: `Bearer ${token}` } }
      )
      setProfileMsg('Profile updated successfully')
    } catch (err) {
      setProfileMsg('Failed to update profile')
    }
  }

  const handlePasswordChange = async (e) => {
    e.preventDefault()
    setPasswordMsg('')
    setPasswordError('')
    try {
      await axios.put(
        'http://localhost:5000/api/doctors/change-password',
        { currentPassword, newPassword },
        { headers: { Authorization: `Bearer ${token}` } }
      )
      setPasswordMsg('Password changed successfully')
      setCurrentPassword('')
      setNewPassword('')
    } catch (err) {
      setPasswordError(err.response?.data?.message || 'Failed to change password')
    }
  }

  const handleImageUpload = async (e) => {
    e.preventDefault()
    setImageMsg('')

    if (!imageFile) {
      setImageMsg('Please select an image')
      return
    }

    const formData = new FormData()
    formData.append('image', imageFile)

    try {
      await axios.put('http://localhost:5000/api/doctors/upload-profile-image', formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data',
        },
      })
      setImageMsg('Profile image updated! Refresh to see changes everywhere.')
    } catch (err) {
      setImageMsg('Failed to upload image')
    }
  }

  return (
    <DoctorLayout>
      <div className="mb-6">
        <h1 className="text-lg sm:text-xl font-bold text-gray-800">Settings</h1>
        <p className="text-gray-500 text-sm">Manage your account settings</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-6 max-w-3xl">

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-xl border border-gray-200 p-5 sm:p-6"
        >
          <div className="flex items-center gap-2 mb-4">
            <User size={18} className="text-indigo-600" />
            <h2 className="font-bold text-gray-800">Profile</h2>
          </div>

          {profileMsg && (
            <div className="bg-green-100 text-green-700 text-sm p-2 rounded mb-3">{profileMsg}</div>
          )}

          <form onSubmit={handleProfileUpdate} className="space-y-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Full name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Specialization</label>
              <input
                type="text"
                value={specialization}
                onChange={(e) => setSpecialization(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <button
              type="submit"
              className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors w-full sm:w-auto"
            >
              Save changes
            </button>
          </form>

          <div className="border-t border-gray-100 mt-5 pt-5">
            <div className="flex items-center gap-2 mb-3">
              <Camera size={16} className="text-indigo-600" />
              <p className="text-sm font-medium text-gray-700">Profile picture</p>
            </div>

            {imageMsg && (
              <div className="bg-blue-100 text-blue-700 text-sm p-2 rounded mb-3">{imageMsg}</div>
            )}

            <form onSubmit={handleImageUpload} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setImageFile(e.target.files[0])}
                className="flex-1 text-sm border border-gray-300 rounded-lg px-3 py-2"
              />
              <button
                type="submit"
                className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors whitespace-nowrap"
              >
                Upload
              </button>
            </form>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white rounded-xl border border-gray-200 p-5 sm:p-6"
        >
          <div className="flex items-center gap-2 mb-4">
            <Lock size={18} className="text-indigo-600" />
            <h2 className="font-bold text-gray-800">Change password</h2>
          </div>

          {passwordMsg && (
            <div className="bg-green-100 text-green-700 text-sm p-2 rounded mb-3">{passwordMsg}</div>
          )}
          {passwordError && (
            <div className="bg-red-100 text-red-700 text-sm p-2 rounded mb-3">{passwordError}</div>
          )}

          <form onSubmit={handlePasswordChange} className="space-y-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Current password</label>
              <div className="relative">
                <input
                  type={showCurrentPassword ? 'text' : 'password'}
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="w-full px-3 py-2 pr-10 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <button
                  type="button"
                  onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showCurrentPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">New password</label>
              <div className="relative">
                <input
                  type={showNewPassword ? 'text' : 'password'}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full px-3 py-2 pr-10 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <button
                  type="button"
                  onClick={() => setShowNewPassword(!showNewPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showNewPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>
            <button
              type="submit"
              className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors w-full sm:w-auto"
            >
              Update password
            </button>
          </form>
        </motion.div>

      </div>
    </DoctorLayout>
  )
}

export default DoctorSettings