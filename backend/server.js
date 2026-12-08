require('dotenv').config();

const cors = require('cors');
const express = require('express');
const connectDB = require('./config/db');
const requestLogger = require('./middleware/requestLogger');
const { errorHandler, notFoundHandler } = require('./middleware/errorHandlers');
const appointmentRoutes = require('./routes/appointmentRoutes');
const authRoutes = require('./routes/authRoutes');
const doctorRoutes = require('./routes/doctorRoutes');
require('./listeners/reminderListener');

const app = express();

app.use(requestLogger);
app.use(cors());
app.use(express.json({ limit: '100kb' }));

app.get('/api/v1/health', (req, res) => {
  res.status(200).json({ success: true, message: 'MediSlot API is running.' });
});
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/doctors', doctorRoutes);
app.use('/api/v1/appointments', appointmentRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

function validateEnvironment() {
  const missing = ['MONGO_URI', 'JWT_SECRET'].filter((key) => !process.env[key]);
  if (missing.length) {
    throw new Error(`Missing required environment variables: ${missing.join(', ')}.`);
  }

  const port = Number(process.env.PORT || 5000);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('PORT must be an integer between 1 and 65535.');
  }
  return port;
}

async function startServer() {
  const port = validateEnvironment();
  await connectDB();
  return app.listen(port, () => {
    console.log(`MediSlot API listening on port ${port}.`);
  });
}

if (require.main === module) {
  startServer().catch((error) => {
    console.error(`Unable to start MediSlot API: ${error.message}`);
    process.exitCode = 1;
  });
}

module.exports = { app, startServer };
