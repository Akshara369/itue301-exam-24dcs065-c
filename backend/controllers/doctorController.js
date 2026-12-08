const mongoose = require('mongoose');
const Doctor = require('../models/Doctor');
const AppError = require('../utils/AppError');
const { DOCTORS_CACHE_KEY, doctorCache } = require('../utils/doctorCache');

async function listDoctors(req, res) {
  const cachedDoctors = doctorCache.get(DOCTORS_CACHE_KEY);
  if (cachedDoctors !== undefined) {
    return res
      .set('X-Cache', 'HIT')
      .status(200)
      .json({ success: true, data: { doctors: cachedDoctors } });
  }

  const doctors = await Doctor.find().sort({ name: 1 }).lean();
  doctorCache.set(DOCTORS_CACHE_KEY, doctors);
  return res
    .set('X-Cache', 'MISS')
    .status(200)
    .json({ success: true, data: { doctors } });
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
  doctorCache.del(DOCTORS_CACHE_KEY);
  return res.status(200).json({ success: true, data: { doctor } });
}

module.exports = { listDoctors, toggleAvailability };
