import express from 'express'
import multer from 'multer'
import MedicalReport from '../models/MedicalReport.js'
import Doctor from '../models/Doctor.js'
import protect from '../middleware/authMiddleware.js'
import protectDoctor from '../middleware/doctorMiddleware.js'

const router = express.Router()

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/')
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + '-' + file.originalname)
  },
})

const upload = multer({ storage })

router.post('/', protect, upload.single('file'), async (req, res) => {
  try {
    const { reportName, doctorName } = req.body

    if (!reportName || !doctorName || !req.file) {
      return res.status(400).json({ message: 'Please fill all fields and select a file' })
    }

    const report = await MedicalReport.create({
      patient: req.patientId,
      reportName,
      doctorName,
      fileUrl: `/uploads/${req.file.filename}`,
      uploadedBy: 'patient',
    })

    res.status(201).json({ message: 'Report uploaded', report })

  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message })
  }
})

router.get('/', protect, async (req, res) => {
  try {
    const reports = await MedicalReport.find({ patient: req.patientId }).sort({ createdAt: -1 })

    res.status(200).json({ reports })

  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message })
  }
})

router.post('/doctor', protectDoctor, upload.single('file'), async (req, res) => {
  try {
    const { patientId, reportName } = req.body

    if (!patientId || !reportName || !req.file) {
      return res.status(400).json({ message: 'Please fill all fields and select a file' })
    }

    const doctor = await Doctor.findById(req.doctorId)

    const report = await MedicalReport.create({
      patient: patientId,
      doctor: req.doctorId,
      reportName,
      doctorName: doctor.name,
      fileUrl: `/uploads/${req.file.filename}`,
      uploadedBy: 'doctor',
    })

    res.status(201).json({ message: 'Report uploaded', report })

  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message })
  }
})

router.get('/doctor/patient/:patientId', protectDoctor, async (req, res) => {
  try {
    const reports = await MedicalReport.find({ patient: req.params.patientId }).sort({ createdAt: -1 })

    res.status(200).json({ reports })

  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message })
  }
})

export default router