import mongoose from 'mongoose'

const medicalReportSchema = new mongoose.Schema({
  patient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Patient',
    required: true,
  },
  doctor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Doctor',
  },
  reportName: {
    type: String,
    required: true,
  },
  doctorName: {
    type: String,
    required: true,
  },
  fileUrl: {
    type: String,
    required: true,
  },
  uploadedBy: {
    type: String,
    enum: ['patient', 'doctor'],
    default: 'patient',
  },
}, { timestamps: true })

const MedicalReport = mongoose.model('MedicalReport', medicalReportSchema)

export default MedicalReport