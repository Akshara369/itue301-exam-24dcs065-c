require('dotenv').config();

const mongoose = require('mongoose');
const connectDB = require('./config/db');
const Doctor = require('./models/Doctor');

const doctors = [
  {
    name: 'Dr Asha Patel',
    specialization: 'Cardiology',
    consultationFee: 800,
    isAvailable: true,
  },
  {
    name: 'Dr Rohan Shah',
    specialization: 'Orthopedics',
    consultationFee: 650,
    isAvailable: true,
  },
  {
    name: 'Dr Meera Desai',
    specialization: 'Dermatology',
    consultationFee: 500,
    isAvailable: false,
  },
];

async function seedDoctors() {
  await connectDB();

  for (const doctor of doctors) {
    await Doctor.updateOne(
      { name: doctor.name, specialization: doctor.specialization },
      { $setOnInsert: doctor },
      { upsert: true },
    );
  }

  console.log(`Seeded or verified ${doctors.length} doctors.`);
}

seedDoctors()
  .catch((error) => {
    console.error(`Unable to seed doctors: ${error.message}`);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
