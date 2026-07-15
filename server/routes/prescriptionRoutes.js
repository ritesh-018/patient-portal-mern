import express from 'express'
import Prescription from '../models/Prescription.js'
import protect from '../middleware/authMiddleware.js'
import protectDoctor from '../middleware/doctorMiddleware.js'

const router = express.Router()

router.post('/', protectDoctor, async (req, res) => {
  try {
    const { patientId, medicineName, dosage, duration } = req.body

    if (!patientId || !medicineName || !dosage || !duration) {
      return res.status(400).json({ message: 'Please fill all fields' })
    }

    const prescription = await Prescription.create({
      patient: patientId,
      doctor: req.doctorId,
      medicineName,
      dosage,
      duration,
    })

    res.status(201).json({ message: 'Prescription added', prescription })

  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message })
  }
})

router.get('/', protect, async (req, res) => {
  try {
    const prescriptions = await Prescription.find({ patient: req.patientId })
      .populate('doctor', 'name specialization')
      .sort({ createdAt: -1 })

    res.status(200).json({ prescriptions })

  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message })
  }
})

router.get('/doctor/all', protectDoctor, async (req, res) => {
  try {
    const prescriptions = await Prescription.find({ doctor: req.doctorId })
      .populate('patient', 'name email')
      .sort({ createdAt: -1 })

    res.status(200).json({ prescriptions })

  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message })
  }
})

export default router