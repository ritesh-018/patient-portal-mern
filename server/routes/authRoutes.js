import express from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import multer from 'multer'
import Patient from '../models/Patient.js'
import protect from '../middleware/authMiddleware.js'

const router = express.Router()

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/')
  },
  filename: (req, file, cb) => {
    cb(null, 'profile-' + Date.now() + '-' + file.originalname)
  },
})

const upload = multer({ storage })

router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Please fill all fields' })
    }

    const existingPatient = await Patient.findOne({ email })

    if (existingPatient) {
      return res.status(400).json({ message: 'Email already registered' })
    }

    const salt = await bcrypt.genSalt(10)
    const hashedPassword = await bcrypt.hash(password, salt)

    const newPatient = await Patient.create({
      name,
      email,
      password: hashedPassword,
    })

    const token = jwt.sign(
      { id: newPatient._id },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    )

    res.status(201).json({
      message: 'Registration successful',
      token,
      patient: {
        id: newPatient._id,
        name: newPatient.name,
        email: newPatient.email,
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

    const patient = await Patient.findOne({ email })

    if (!patient) {
      return res.status(400).json({ message: 'Invalid email or password' })
    }

    const isMatch = await bcrypt.compare(password, patient.password)

    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid email or password' })
    }

    const token = jwt.sign(
      { id: patient._id },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    )

    res.status(200).json({
      message: 'Login successful',
      token,
      patient: {
        id: patient._id,
        name: patient.name,
        email: patient.email,
      },
    })

  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message })
  }
})

router.get('/profile', protect, async (req, res) => {
  try {
    const patient = await Patient.findById(req.patientId).select('-password')

    if (!patient) {
      return res.status(404).json({ message: 'Patient not found' })
    }

    res.status(200).json({ patient })

  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message })
  }
})

router.put('/update-profile', protect, async (req, res) => {
  try {
    const { name } = req.body

    if (!name) {
      return res.status(400).json({ message: 'Name is required' })
    }

    const patient = await Patient.findById(req.patientId)
    patient.name = name
    await patient.save()

    res.status(200).json({ message: 'Profile updated', patient: { name: patient.name, email: patient.email } })

  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message })
  }
})

router.put('/change-password', protect, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: 'Please fill all fields' })
    }

    const patient = await Patient.findById(req.patientId)

    const isMatch = await bcrypt.compare(currentPassword, patient.password)

    if (!isMatch) {
      return res.status(400).json({ message: 'Current password is incorrect' })
    }

    const salt = await bcrypt.genSalt(10)
    patient.password = await bcrypt.hash(newPassword, salt)
    await patient.save()

    res.status(200).json({ message: 'Password updated successfully' })

  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message })
  }
})

router.put('/upload-profile-image', protect, upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Please select an image' })
    }

    const patient = await Patient.findById(req.patientId)
    patient.profileImage = `/uploads/${req.file.filename}`
    await patient.save()

    res.status(200).json({ message: 'Profile image updated', profileImage: patient.profileImage })

  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message })
  }
})

export default router