const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const AppError = require('../utils/AppError');

function publicUser(user) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
  };
}

async function register(req, res) {
  const { name, email, password, phone } = req.body || {};
  if ([name, email, password, phone].some((value) => typeof value !== 'string' || !value.trim())) {
    throw new AppError(400, 'name, email, password and phone are required.');
  }

  const hashedPassword = await bcrypt.hash(password, 12);
  const user = await User.create({
    name,
    email,
    password: hashedPassword,
    phone,
    role: 'patient',
  });

  return res.status(201).json({
    success: true,
    data: { user: publicUser(user) },
  });
}

async function login(req, res) {
  const { email, password } = req.body || {};
  if (typeof email !== 'string' || typeof password !== 'string') {
    throw new AppError(400, 'email and password are required.');
  }

  const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');
  if (!user || !(await bcrypt.compare(password, user.password))) {
    throw new AppError(401, 'Invalid email or password.');
  }

  if (!process.env.JWT_SECRET) {
    throw new AppError(500, 'Authentication is not configured.');
  }

  const token = jwt.sign(
    { id: user._id.toString(), role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: '1h' },
  );

  return res.status(200).json({
    success: true,
    data: { token, user: publicUser(user) },
  });
}

module.exports = { login, register };
