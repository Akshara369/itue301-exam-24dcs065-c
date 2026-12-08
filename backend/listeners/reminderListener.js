const appointmentEvents = require('../events/appointmentEvents');

function wait(milliseconds) {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

async function simulateReminder({ appointmentNo, doctorName, date, timeSlot }) {
  const details = `appointment=${appointmentNo} doctor=${doctorName} date=${date} time=${timeSlot}`;
  console.log(`[REMINDER] start [${new Date().toISOString()}] ${details}`);
  await wait(2000);
  console.log(`[REMINDER] done [${new Date().toISOString()}] ${details}`);
}

appointmentEvents.on('appointment-booked', (appointment) => {
  simulateReminder(appointment).catch((error) => {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`[REMINDER] error [${new Date().toISOString()}] ${message}`);
  });
});

module.exports = appointmentEvents;
