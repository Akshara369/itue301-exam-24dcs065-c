const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required.'],
    trim: true,
  },
  email: {
    type: String,
    required: [true, 'Email is required.'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Email must be a valid email address.'],
  },
  password: {
    type: String,
    required: [true, 'Password is required.'],
    select: false,
  },
  phone: {
    type: String,
    required: [true, 'Phone is required.'],
    match: [/^\d{10}$/, 'Phone must contain exactly 10 digits.'],
  },
  role: {
    type: String,
    enum: ['patient', 'doctor', 'admin'],
    default: 'patient',
    required: true,
  },
}, {
  collection: 'User',
  timestamps: true,
  toJSON: {
    transform(document, result) {
      delete result.password;
      delete result.__v;
      return result;
    },
  },
  toObject: {
    transform(document, result) {
      delete result.password;
      delete result.__v;
      return result;
    },
  },
});

module.exports = mongoose.models.User || mongoose.model('User', UserSchema);
