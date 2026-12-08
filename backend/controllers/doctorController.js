const mongoose = require('mongoose');
const Doctor = require('../models/Doctor');
const AppError = require('../utils/AppError');

async function listDoctors(req, res) {
  const doctors = await Doctor.find().sort({ name: 1 });
  return res.status(200).json({ success: true, data: { doctors } });
}

async function toggleAvailability(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    throw new AppError(400, 'Doctor id must be a valid MongoDB ObjectId.');
  }

  const doctor = await Doctor.findById(req.params.id);
  if (!doctor) {
    throw new AppError(404, 'Doctor not found.');
  }

  doctor.isAvailable = !doctor.isAvailable;
  await doctor.save();
  return res.status(200).json({ success: true, data: { doctor } });
}

module.exports = { listDoctors, toggleAvailability };
