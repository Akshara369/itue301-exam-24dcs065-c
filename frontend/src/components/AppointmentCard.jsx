const statusColors = {
  booked: 'blue',
  'checked-in': 'teal',
  'in-consultation': 'orange',
  completed: 'green',
  cancelled: 'grey',
};

function formatDate(value) {
  if (!value) return '—';
  const dateOnly = /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : null;
  const date = dateOnly ? null : new Date(value);
  if (dateOnly) {
    const [year, month, day] = value.split('-');
    return `${day}/${month}/${year}`;
  }
  if (!date || Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(date);
}

export default function AppointmentCard({
  appointmentNo,
  doctorName,
  date,
  timeSlot,
  visitType,
  status,
  fee,
  onCancel,
}) {
  const color = statusColors[status] || 'grey';

  return (
    <article className="appointment-card">
      <div className="appointment-card__top">
        <div>
          <p className="eyebrow">Appointment</p>
          <h3>{appointmentNo}</h3>
        </div>
        <span className={`status-pill status-pill--${color}`}>{status}</span>
      </div>
      <dl className="appointment-details">
        <div><dt>Doctor</dt><dd>{doctorName}</dd></div>
        <div><dt>Date</dt><dd>{formatDate(date)}</dd></div>
        <div><dt>Time</dt><dd>{timeSlot}</dd></div>
        <div>
          <dt>Visit type</dt>
          <dd>
            {visitType}
            {visitType === 'video' && <span className="video-tag">VIDEO</span>}
          </dd>
        </div>
        <div><dt>Fee</dt><dd>₹{Number(fee).toLocaleString('en-IN')}</dd></div>
      </dl>
      {status === 'booked' && (
        <button className="button button--quiet cancel-button" type="button" onClick={() => onCancel?.(appointmentNo)}>
          Cancel
        </button>
      )}
    </article>
  );
}
