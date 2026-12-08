const express = require('express');
const {
  cancelAppointment,
  createAppointment,
  listMyAppointments,
  updateAppointmentStatus,
} = require('../controllers/appointmentController');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateAppointment = require('../middleware/validateAppointment');
const asyncHandler = require('../utils/asyncHandler');

const router = express.Router();

router.post('/', authGuard, authorize('patient'), validateAppointment, asyncHandler(createAppointment));
router.get('/my', authGuard, authorize('patient'), asyncHandler(listMyAppointments));
router.patch('/:id/cancel', authGuard, asyncHandler(cancelAppointment));
router.patch('/:id/status', authGuard, authorize('doctor'), asyncHandler(updateAppointmentStatus));

module.exports = router;
