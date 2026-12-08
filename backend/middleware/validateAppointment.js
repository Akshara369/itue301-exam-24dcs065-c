const mongoose = require('mongoose');
const { TIME_SLOTS, VISIT_TYPES } = require('../constants/appointment');

function isCalendarDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const parsed = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

module.exports = function validateAppointment(req, res, next) {
  const body = req.body && typeof req.body === 'object' && !Array.isArray(req.body)
    ? req.body
    : {};
  const errors = [];
  const visitType = body.visitType === undefined ? 'in-person' : body.visitType;

  if (typeof body.doctorId !== 'string' || !mongoose.isValidObjectId(body.doctorId)) {
    errors.push('doctorId must be a valid MongoDB ObjectId.');
  }

  if (!isCalendarDate(body.date)) {
    errors.push('date must be a valid date in YYYY-MM-DD format.');
  } else {
    const date = new Date(`${body.date}T00:00:00.000Z`);
    const today = new Date();
    const todayUtc = Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate());
    if (date.getTime() < todayUtc) {
      errors.push('date cannot be in the past.');
    }
  }

  if (!TIME_SLOTS.includes(body.timeSlot)) {
    errors.push(`timeSlot must be one of: ${TIME_SLOTS.join(', ')}.`);
  }

  if (!VISIT_TYPES.includes(visitType)) {
    errors.push(`visitType must be one of: ${VISIT_TYPES.join(', ')}.`);
  }

  if (errors.length) {
    return res.status(400).json({
      success: false,
      message: 'Invalid appointment request.',
      errors,
    });
  }

  req.validatedAppointment = {
    doctorId: new mongoose.Types.ObjectId(body.doctorId),
    date: new Date(`${body.date}T00:00:00.000Z`),
    timeSlot: body.timeSlot,
    visitType,
  };
  return next();
};
