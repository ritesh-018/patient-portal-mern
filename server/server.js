import express from 'express'
import cors from 'cors'
import mongoose from 'mongoose'
import dotenv from 'dotenv'
import authRoutes from './routes/authRoutes.js'
import appointmentRoutes from './routes/appointmentRoutes.js'
import reportRoutes from './routes/reportRoutes.js'
import prescriptionRoutes from './routes/prescriptionRoutes.js'
import doctorRoutes from './routes/doctorRoutes.js'

dotenv.config()

const app = express()

app.use(cors())
app.use(express.json())
app.use('/uploads', express.static('uploads'))

app.get('/', (req, res) => {
  res.send('Server is running!')
})

app.use('/api/auth', authRoutes)
app.use('/api/appointments', appointmentRoutes)
app.use('/api/reports', reportRoutes)
app.use('/api/prescriptions', prescriptionRoutes)
app.use('/api/doctors', doctorRoutes)

const PORT = process.env.PORT || 5000

mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log('MongoDB connected successfully')
    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`)
    })
  })
  .catch((error) => {
    console.log('MongoDB connection failed:', error.message)
  })