import { useState } from 'react'
import axios from 'axios'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Mail, Lock, ArrowRight, Heart, User, Stethoscope, Eye, EyeOff } from 'lucide-react'
import MedicalIllustration from '../components/MedicalIllustration'

function Login() {
  const navigate = useNavigate()
  const [userType, setUserType] = useState('patient')
  const [showPassword, setShowPassword] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      if (userType === 'patient') {
        const response = await axios.post('http://localhost:5000/api/auth/login', { email, password })
        localStorage.setItem('token', response.data.token)
        navigate('/dashboard')
      } else {
        const response = await axios.post('http://localhost:5000/api/doctors/login', { email, password })
        localStorage.setItem('doctorToken', response.data.token)
        navigate('/doctor/dashboard')
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex">

      <div className="hidden md:flex w-1/2 bg-gradient-to-br from-indigo-600 via-indigo-700 to-purple-800 flex-col items-center justify-center text-white p-12 relative overflow-hidden">

        <motion.div
          className="absolute top-16 left-16 w-20 h-20 bg-white/10 rounded-full"
          animate={{ y: [0, -20, 0], x: [0, 10, 0] }}
          transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.div
          className="absolute bottom-20 right-16 w-32 h-32 bg-purple-400/10 rounded-full blur-md"
          animate={{ scale: [1, 1.15, 1] }}
          transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
        />

        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, ease: 'easeOut' }}
        >
          <MedicalIllustration />
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="text-3xl font-bold mb-2 mt-4"
        >
          Patient Portal
        </motion.h1>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.5 }}
          className="text-indigo-200 text-center max-w-sm"
        >
          Manage your appointments, records, and care — all in one secure place.
        </motion.p>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.7 }}
          className="flex items-center gap-2 mt-6 text-indigo-200 text-sm"
        >
          <Heart size={16} className="text-pink-300" />
          <span>Trusted by thousands of patients</span>
        </motion.div>
      </div>

      <div className="w-full md:w-1/2 flex items-center justify-center bg-gray-50 p-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-sm"
        >
          <h2 className="text-2xl font-bold text-gray-800 mb-1">Welcome back</h2>
          <p className="text-gray-500 mb-6">Log in to access your dashboard</p>

          <div className="flex bg-gray-100 rounded-lg p-1 mb-6">
            <button
              type="button"
              onClick={() => setUserType('patient')}
              className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-md text-sm font-medium transition-colors ${
                userType === 'patient' ? 'bg-white text-indigo-600 shadow-sm' : 'text-gray-500'
              }`}
            >
              <User size={16} />
              Patient
            </button>
            <button
              type="button"
              onClick={() => setUserType('doctor')}
              className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-md text-sm font-medium transition-colors ${
                userType === 'doctor' ? 'bg-white text-indigo-600 shadow-sm' : 'text-gray-500'
              }`}
            >
              <Stethoscope size={16} />
              Doctor
            </button>
          </div>

          {error && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="bg-red-100 text-red-700 text-sm p-2 rounded mb-4 overflow-hidden"
            >
              {error}
            </motion.div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="mb-5 relative">
              <Mail size={18} className="absolute left-3 top-3.5 text-gray-400 peer-focus:text-indigo-600 z-10" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder=" "
                className="peer w-full pl-10 pr-3 pt-4 pb-1.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200"
              />
              <label className="absolute left-10 top-3.5 text-gray-400 text-sm transition-all duration-200 pointer-events-none
                peer-focus:top-1.5 peer-focus:text-xs peer-focus:text-indigo-600
                peer-[&:not(:placeholder-shown)]:top-1.5 peer-[&:not(:placeholder-shown)]:text-xs">
                Email address
              </label>
            </div>

            <div className="mb-2 relative">
              <Lock size={18} className="absolute left-3 top-3.5 text-gray-400 peer-focus:text-indigo-600 z-10" />
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder=" "
                className="peer w-full pl-10 pr-10 pt-4 pb-1.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200"
              />
              <label className="absolute left-10 top-3.5 text-gray-400 text-sm transition-all duration-200 pointer-events-none
                peer-focus:top-1.5 peer-focus:text-xs peer-focus:text-indigo-600
                peer-[&:not(:placeholder-shown)]:top-1.5 peer-[&:not(:placeholder-shown)]:text-xs">
                Password
              </label>
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-3.5 text-gray-400 hover:text-gray-600 z-10"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>

            <motion.button
              whileHover={{ scale: 1.02, boxShadow: '0 10px 25px -5px rgba(99,102,241,0.4)' }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              disabled={loading}
              className="w-full bg-indigo-600 text-white py-2.5 rounded-lg font-medium flex items-center justify-center gap-2 shadow-md disabled:opacity-60"
            >
              {loading ? 'Logging in...' : (
                <>
                  Log in <ArrowRight size={18} />
                </>
              )}
            </motion.button>
          </form>

          <p className="text-center text-sm text-gray-500 mt-6">
            Don't have an account?{' '}
            <a href={userType === 'patient' ? '/register' : '/doctor/register'} className="text-indigo-600 font-medium hover:underline">
              Register
            </a>
          </p>
        </motion.div>
      </div>

    </div>
  )
}

export default Login