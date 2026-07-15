import express from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import multer from 'multer'
import Doctor from '../models/Doctor.js'
import Patient from '../models/Patient.js'
import protectDoctor from '../middleware/doctorMiddleware.js'

const router = express.Router()

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/')
  },
  filename: (req, file, cb) => {
    cb(null, 'doctor-profile-' + Date.now() + '-' + file.originalname)
  },
})

const upload = multer({ storage })

router.post('/register', async (req, res) => {
  try {
    const { name, email, password, specialization } = req.body

    if (!name || !email || !password || !specialization) {
      return res.status(400).json({ message: 'Please fill all fields' })
    }

    const existingDoctor = await Doctor.findOne({ email })

    if (existingDoctor) {
      return res.status(400).json({ message: 'Email already registered' })
    }

    const salt = await bcrypt.genSalt(10)
    const hashedPassword = await bcrypt.hash(password, salt)

    const newDoctor = await Doctor.create({
      name,
      email,
      password: hashedPassword,
      specialization,
    })

    const token = jwt.sign(
      { id: newDoctor._id, role: 'doctor' },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    )

    res.status(201).json({
      message: 'Registration successful',
      token,
      doctor: {
        id: newDoctor._id,
        name: newDoctor.name,
        email: newDoctor.email,
        specialization: newDoctor.specialization,
      },
    })

  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message })
  }
})

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body

    if (!email || !password) {
      return res.status(400).json({ message: 'Please fill all fields' })
    }

    const doctor = await Doctor.findOne({ email })

    if (!doctor) {
      return res.status(400).json({ message: 'Invalid email or password' })
    }

    const isMatch = await bcrypt.compare(password, doctor.password)

    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid email or password' })
    }

    const token = jwt.sign(
      { id: doctor._id, role: 'doctor' },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    )

    res.status(200).json({
      message: 'Login successful',
      token,
      doctor: {
        id: doctor._id,
        name: doctor.name,
        email: doctor.email,
        specialization: doctor.specialization,
      },
    })

  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message })
  }
})

router.get('/list', async (req, res) => {
  try {
    const doctors = await Doctor.find().select('name specialization')

    res.status(200).json({ doctors })

  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message })
  }
})

router.get('/profile', protectDoctor, async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.doctorId).select('-password')

    if (!doctor) {
      return res.status(404).json({ message: 'Doctor not found' })
    }

    res.status(200).json({ doctor })

  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message })
  }
})

router.put('/update-profile', protectDoctor, async (req, res) => {
  try {
    const { name, specialization } = req.body

    if (!name) {
      return res.status(400).json({ message: 'Name is required' })
    }

    const doctor = await Doctor.findById(req.doctorId)
    doctor.name = name
    if (specialization) doctor.specialization = specialization
    await doctor.save()

    res.status(200).json({
      message: 'Profile updated',
      doctor: { name: doctor.name, email: doctor.email, specialization: doctor.specialization },
    })

  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message })
  }
})

router.put('/change-password', protectDoctor, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: 'Please fill all fields' })
    }

    const doctor = await Doctor.findById(req.doctorId)

    const isMatch = await bcrypt.compare(currentPassword, doctor.password)

    if (!isMatch) {
      return res.status(400).json({ message: 'Current password is incorrect' })
    }

    const salt = await bcrypt.genSalt(10)
    doctor.password = await bcrypt.hash(newPassword, salt)
    await doctor.save()

    res.status(200).json({ message: 'Password updated successfully' })

  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message })
  }
})

router.put('/upload-profile-image', protectDoctor, upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Please select an image' })
    }

    const doctor = await Doctor.findById(req.doctorId)
    doctor.profileImage = `/uploads/${req.file.filename}`
    await doctor.save()

    res.status(200).json({ message: 'Profile image updated', profileImage: doctor.profileImage })

  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message })
  }
})

router.get('/patients', protectDoctor, async (req, res) => {
  try {
    const patients = await Patient.find().select('name email createdAt')

    res.status(200).json({ patients })

  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message })
  }
})

export default router