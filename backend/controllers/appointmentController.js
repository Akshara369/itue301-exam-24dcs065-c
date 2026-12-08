const crypto = require('crypto');
const mongoose = require('mongoose');
const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const AppError = require('../utils/AppError');
const { VISIT_STATUS_FLOW } = require('../constants/appointment');
const appointmentEvents = require('../events/appointmentEvents');

function createAppointmentNo() {
  return `MS${Date.now()}${crypto.randomInt(1000, 10000)}`;
}

async function createAppointment(req, res) {
  const { doctorId, date, timeSlot, visitType } = req.validatedAppointment;
  const doctor = await Doctor.findById(doctorId);
  if (!doctor || !doctor.isAvailable) {
    throw new AppError(400, 'Doctor does not exist or is not available.');
  }

  const existingAppointment = await Appointment.findOne({
    doctorId,
    date,
    timeSlot,
    status: { $ne: 'cancelled' },
  });
  if (existingAppointment) {
    throw new AppError(409, 'This doctor already has an appointment in that time slot.');
  }

  const fee = visitType === 'video'
    ? Math.round(doctor.consultationFee * 0.8)
    : doctor.consultationFee;

  const appointment = await Appointment.create({
    appointmentNo: createAppointmentNo(),
    patientId: req.user.id,
    doctorId,
    date,
    timeSlot,
    visitType,
    fee,
  });
  await appointment.populate('doctorId', 'name specialization');

  appointmentEvents.emit('appointment-booked', {
    appointmentNo: appointment.appointmentNo,
    doctorName: doctor.name,
    date: appointment.date.toISOString().slice(0, 10),
    timeSlot: appointment.timeSlot,
  });

  return res.status(201).json({ success: true, data: { appointment } });
}

async function listMyAppointments(req, res) {
  const appointments = await Appointment.find({ patientId: req.user.id })
    .sort({ date: -1 })
    .populate('doctorId', 'name specialization');
  return res.status(200).json({ success: true, data: { appointments } });
}

async function cancelAppointment(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    throw new AppError(400, 'Appointment id must be a valid MongoDB ObjectId.');
  }

  const appointment = await Appointment.findById(req.params.id);
  if (!appointment) {
    throw new AppError(404, 'Appointment not found.');
  }
  if (appointment.patientId.toString() !== req.user.id) {
    throw new AppError(403, 'You can only cancel your own appointment.');
  }
  if (appointment.status !== 'booked') {
    throw new AppError(400, 'Only booked appointments can be cancelled.');
  }

  appointment.status = 'cancelled';
  await appointment.save();
  await appointment.populate('doctorId', 'name specialization');
  return res.status(200).json({ success: true, data: { appointment } });
}

async function updateAppointmentStatus(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    throw new AppError(400, 'Appointment id must be a valid MongoDB ObjectId.');
  }

  const { status } = req.body || {};
  if (typeof status !== 'string') {
    throw new AppError(400, 'status is required.');
  }

  const appointment = await Appointment.findById(req.params.id);
  if (!appointment) {
    throw new AppError(404, 'Appointment not found.');
  }

  const currentIndex = VISIT_STATUS_FLOW.indexOf(appointment.status);
  const requestedIndex = VISIT_STATUS_FLOW.indexOf(status);
  if (requestedIndex !== currentIndex + 1) {
    throw new AppError(400, 'Appointment status must move forward by one step.');
  }

  appointment.status = status;
  await appointment.save();
  await appointment.populate('doctorId', 'name specialization');
  return res.status(200).json({ success: true, data: { appointment } });
}

module.exports = {
  cancelAppointment,
  createAppointment,
  listMyAppointments,
  updateAppointmentStatus,
};
