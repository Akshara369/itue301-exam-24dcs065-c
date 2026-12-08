const express = require('express');
const { listDoctors, toggleAvailability } = require('../controllers/doctorController');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const asyncHandler = require('../utils/asyncHandler');

const router = express.Router();

router.get('/', asyncHandler(listDoctors));
router.patch('/:id', authGuard, authorize('doctor'), asyncHandler(toggleAvailability));

module.exports = router;
