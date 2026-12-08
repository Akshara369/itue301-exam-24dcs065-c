import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AppointmentCard from '../components/AppointmentCard';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';
const LOAD_ERROR = 'Unable to load your appointments. Please try again.';
const STATUSES = ['booked', 'checked-in', 'in-consultation', 'completed', 'cancelled'];

function getAppointments(payload) {
  const data = payload?.data ?? payload;
  const appointments = Array.isArray(data) ? data : data?.appointments;
  if (!Array.isArray(appointments)) {
    throw new Error('The server returned an invalid appointments list.');
  }
  return appointments;
}

function getUpdatedAppointment(payload) {
  let appointment = payload?.appointment ?? payload?.data?.appointment ?? payload?.data ?? payload;
  if (appointment?.appointment) appointment = appointment.appointment;
  if (!appointment || typeof appointment !== 'object' || Array.isArray(appointment)) {
    throw new Error('The server returned an invalid appointment.');
  }
  return appointment;
}

function appointmentId(appointment) {
  return appointment._id || appointment.id;
}

export default function MyAppointmentsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');
  const [cancelingId, setCancelingId] = useState('');
  const [cancelError, setCancelError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    async function loadAppointments() {
      setLoading(true);
      setError('');
      try {
        const response = await fetch(`${API_URL}/appointments/my`, {
          headers: { Authorization: `Bearer ${token}` },
          signal: controller.signal,
        });
        if (response.status === 401) {
          logout();
          navigate('/', { replace: true });
          return;
        }
        if (!response.ok) throw new Error(LOAD_ERROR);

        const result = await response.json();
        const patientAppointments = getAppointments(result);
        if (active) setAppointments(patientAppointments);
      } catch {
        if (active && !controller.signal.aborted) setError(LOAD_ERROR);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadAppointments();
    return () => {
      active = false;
      controller.abort();
    };
  }, [token, logout, navigate]);

  const filteredAppointments = useMemo(
    () => appointments.filter((appointment) => (
      (statusFilter === 'All' || appointment.status === statusFilter)
      && (typeFilter === 'All' || appointment.visitType === typeFilter)
    )),
    [appointments, statusFilter, typeFilter],
  );

  async function handleCancel(appointmentNo) {
    const appointment = appointments.find((item) => item.appointmentNo === appointmentNo);
    const id = appointment && appointmentId(appointment);
    if (!id) {
      setCancelError('Unable to cancel this appointment. Please try again.');
      return;
    }

    setCancelError('');
    setCancelingId(id);
    try {
      const response = await fetch(`${API_URL}/appointments/${encodeURIComponent(id)}/cancel`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }

      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message || 'Unable to cancel this appointment. Please try again.');
      }
      const updatedAppointment = getUpdatedAppointment(result);
      setAppointments((current) => current.map((item) => (
        appointmentId(item) === id ? { ...item, ...updatedAppointment } : item
      )));
    } catch (requestError) {
      setCancelError(requestError.message || 'Unable to cancel this appointment. Please try again.');
    } finally {
      setCancelingId('');
    }
  }

  return (
    <section className="content-page content-page--appointments">
      <div className="page-heading-row">
        <div className="page-heading">
          <p className="eyebrow">Your care at a glance</p>
          <h1>My appointments</h1>
          <p>Review your bookings and their latest status.</p>
        </div>
        <Link className="button button--primary heading-action" to="/book">
          <span aria-hidden="true">＋</span>
          Book appointment
        </Link>
      </div>

      <div className="appointment-toolbar">
        {!loading && !error && (
          <p className="appointment-count">
            {filteredAppointments.length} {filteredAppointments.length === 1 ? 'appointment' : 'appointments'}
          </p>
        )}
        <div className="appointment-filters">
          <label>
            Status
            <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
              <option value="All">All statuses</option>
              {STATUSES.map((status) => <option key={status} value={status}>{status}</option>)}
            </select>
          </label>
          <label>
            Visit type
            <select value={typeFilter} onChange={(event) => setTypeFilter(event.target.value)}>
              <option value="All">All visit types</option>
              <option value="in-person">in-person</option>
              <option value="video">video</option>
            </select>
          </label>
        </div>
      </div>

      {loading && <p className="loading" role="status">Loading your appointments…</p>}
      {!loading && error && <p className="form-message form-message--error" role="alert">{error}</p>}
      {!loading && !error && cancelError && (
        <p className="form-message form-message--error" role="alert">{cancelError}</p>
      )}
      {!loading && !error && !filteredAppointments.length && (
        <div className="empty-state panel">
          <span className="empty-state__icon" aria-hidden="true">◷</span>
          <h2>{appointments.length ? 'No matching appointments' : 'No appointments yet'}</h2>
          <p>
            {appointments.length
              ? 'Try adjusting the filters to see your bookings.'
              : 'Your bookings will appear here once you make an appointment.'}
          </p>
        </div>
      )}
      {!loading && !error && filteredAppointments.length > 0 && (
        <div className="appointment-list">
          {filteredAppointments.map((appointment) => (
            <AppointmentCard
              key={appointmentId(appointment) || appointment.appointmentNo}
              appointmentNo={appointment.appointmentNo}
              doctorName={appointment.doctorId?.name || appointment.doctorName || 'Doctor'}
              date={appointment.date}
              timeSlot={appointment.timeSlot}
              visitType={appointment.visitType}
              status={appointment.status}
              fee={appointment.fee}
              onCancel={handleCancel}
            />
          ))}
        </div>
      )}
      {cancelingId && <span className="visually-hidden" role="status">Cancelling appointment…</span>}
    </section>
  );
}
