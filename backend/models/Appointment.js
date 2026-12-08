const mongoose = require('mongoose');
const {
  APPOINTMENT_STATUSES,
  TIME_SLOTS,
  VISIT_TYPES,
} = require('../constants/appointment');

const AppointmentSchema = new mongoose.Schema({
  appointmentNo: {
    type: String,
    required: [true, 'Appointment number is required.'],
    unique: true,
  },
  patientId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Patient is required.'],
  },
  doctorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Doctor',
    required: [true, 'Doctor is required.'],
  },
  date: {
    type: Date,
    required: [true, 'Appointment date is required.'],
  },
  timeSlot: {
    type: String,
    enum: TIME_SLOTS,
    required: [true, 'Time slot is required.'],
  },
  visitType: {
    type: String,
    enum: VISIT_TYPES,
    default: 'in-person',
  },
  fee: {
    type: Number,
    required: [true, 'Fee is required.'],
    min: [0, 'Fee cannot be negative.'],
  },
  status: {
    type: String,
    enum: APPOINTMENT_STATUSES,
    default: 'booked',
  },
}, { collection: 'Appointment', timestamps: true });

AppointmentSchema.index({ doctorId: 1, date: 1, timeSlot: 1 });
AppointmentSchema.index({ patientId: 1, date: -1 });

module.exports = mongoose.models.Appointment || mongoose.model('Appointment', AppointmentSchema);
