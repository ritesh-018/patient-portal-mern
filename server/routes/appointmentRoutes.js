import express from 'express'
import Appointment from '../models/Appointment.js'
import protect from '../middleware/authMiddleware.js'
import protectDoctor from '../middleware/doctorMiddleware.js'

const router = express.Router()

router.post('/', protect, async (req, res) => {
  try {
    const { doctor, date, time } = req.body

    if (!doctor || !date || !time) {
      return res.status(400).json({ message: 'Please fill all fields' })
    }

    const appointment = await Appointment.create({
      patient: req.patientId,
      doctor,
      date,
      time,
    })

    res.status(201).json({ message: 'Appointment booked', appointment })

  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message })
  }
})

router.get('/', protect, async (req, res) => {
  try {
    const appointments = await Appointment.find({ patient: req.patientId })
      .populate('doctor', 'name specialization')
      .sort({ date: 1 })

    res.status(200).json({ appointments })

  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message })
  }
})

router.put('/:id/cancel', protect, async (req, res) => {
  try {
    const appointment = await Appointment.findOne({ _id: req.params.id, patient: req.patientId })

    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' })
    }

    appointment.status = 'cancelled'
    await appointment.save()

    res.status(200).json({ message: 'Appointment cancelled', appointment })

  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message })
  }
})

router.get('/doctor/all', protectDoctor, async (req, res) => {
  try {
    const appointments = await Appointment.find({ doctor: req.doctorId })
      .populate('patient', 'name email')
      .sort({ date: 1 })

    res.status(200).json({ appointments })

  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message })
  }
})

router.put('/:id/status', protectDoctor, async (req, res) => {
  try {
    const { status } = req.body

    const appointment = await Appointment.findOne({ _id: req.params.id, doctor: req.doctorId })

    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' })
    }

    appointment.status = status
    await appointment.save()

    res.status(200).json({ message: 'Status updated', appointment })

  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message })
  }
})

export default router