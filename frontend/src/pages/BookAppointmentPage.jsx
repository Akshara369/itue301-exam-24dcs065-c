import { useEffect, useMemo, useState } from 'react';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';
const TIME_SLOTS = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30'];

export default function BookAppointmentPage() {
  const { token } = useAuth();
  const [doctors, setDoctors] = useState([]);
  const [doctorId, setDoctorId] = useState('');
  const [date, setDate] = useState('');
  const [timeSlot, setTimeSlot] = useState('');
  const [visitType, setVisitType] = useState('in-person');
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [doctorError, setDoctorError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function loadDoctors() {
      setLoadingDoctors(true);
      setDoctorError('');
      try {
        const response = await fetch(`${API_URL}/doctors`);
        const result = await response.json();
        if (!response.ok) throw new Error(result.message || 'Unable to load doctors.');
        const payload = result.data ?? result;
        const doctorList = Array.isArray(payload) ? payload : payload.doctors;
        if (!Array.isArray(doctorList)) throw new Error('The server returned an invalid doctor list.');
        if (active) setDoctors(doctorList);
      } catch (requestError) {
        if (active) setDoctorError(requestError.message || 'Unable to load doctors.');
      } finally {
        if (active) setLoadingDoctors(false);
      }
    }

    loadDoctors();
    return () => {
      active = false;
    };
  }, []);

  const selectedDoctor = useMemo(
    () => doctors.find((doctor) => doctor._id === doctorId || doctor.id === doctorId),
    [doctors, doctorId],
  );
  const payableFee = selectedDoctor
    ? Math.round(Number(selectedDoctor.consultationFee) * (visitType === 'video' ? 0.8 : 1))
    : null;

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setMessage('');
    setSubmitting(true);

    try {
      const response = await fetch(`${API_URL}/appointments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ doctorId, date, timeSlot, visitType }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || 'Unable to book this appointment.');
      const appointment = result.appointment || result.data?.appointment || result.data || result;
      if (!appointment.appointmentNo) {
        throw new Error('The server did not return an appointment number.');
      }
      setMessage(`Appointment booked: ${appointment.appointmentNo}`);
      setDate('');
      setTimeSlot('');
    } catch (requestError) {
      setError(requestError.message || 'Unable to connect to the server.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="content-page content-page--booking">
      <div className="page-heading">
        <p className="eyebrow">Plan your visit</p>
        <h1>Book an appointment</h1>
        <p>Choose a specialist and a time that works for you.</p>
      </div>
      <form className="panel booking-form" onSubmit={handleSubmit}>
        <label>
          Doctor
          <select value={doctorId} onChange={(event) => setDoctorId(event.target.value)} required>
            <option value="">
              {loadingDoctors ? 'Loading doctors…' : 'Choose a doctor'}
            </option>
            {doctors.map((doctor) => (
              <option
                key={doctor._id || doctor.id}
                value={doctor._id || doctor.id}
                disabled={doctor.isAvailable === false}
              >
                {doctor.name} · {doctor.specialization}
                {doctor.isAvailable === false ? ' (Unavailable)' : ''}
              </option>
            ))}
          </select>
        </label>
        {doctorError && <p className="form-message form-message--error" role="alert">{doctorError}</p>}
        <div className="form-row">
          <label>
            Date
            <input
              type="date"
              min={new Date().toISOString().slice(0, 10)}
              value={date}
              onChange={(event) => setDate(event.target.value)}
              required
            />
          </label>
          <label>
            Time slot
            <select value={timeSlot} onChange={(event) => setTimeSlot(event.target.value)} required>
              <option value="">Choose a time</option>
              {TIME_SLOTS.map((slot) => <option key={slot} value={slot}>{slot}</option>)}
            </select>
          </label>
        </div>
        <fieldset className="visit-options">
          <legend>Visit type</legend>
          <label className="radio-option">
            <input
              type="radio"
              name="visitType"
              value="in-person"
              checked={visitType === 'in-person'}
              onChange={(event) => setVisitType(event.target.value)}
            />
            <span>In-person</span>
          </label>
          <label className="radio-option">
            <input
              type="radio"
              name="visitType"
              value="video"
              checked={visitType === 'video'}
              onChange={(event) => setVisitType(event.target.value)}
            />
            <span>Video visit</span>
          </label>
        </fieldset>
        <div className="fee-summary" aria-live="polite">
          <span>Payable fee</span>
          <strong>{payableFee === null ? 'Choose a doctor' : `₹${payableFee.toLocaleString('en-IN')}`}</strong>
        </div>
        {message && <p className="form-message form-message--success" role="status">{message}</p>}
        {error && <p className="form-message form-message--error" role="alert">{error}</p>}
        <button
          className="button button--primary button--full"
          type="submit"
          disabled={submitting || loadingDoctors || !doctors.length}
        >
          {submitting ? 'Booking…' : 'Confirm appointment'}
        </button>
      </form>
    </section>
  );
}
