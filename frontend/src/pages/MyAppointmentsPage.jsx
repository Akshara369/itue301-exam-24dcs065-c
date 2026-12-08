export default function MyAppointmentsPage() {
  return (
    <section className="content-page">
      <div className="page-heading">
        <p className="eyebrow">Your care at a glance</p>
        <h1>My appointments</h1>
        <p>Your appointment list will appear here.</p>
      </div>
      <div className="empty-state panel">
        <span className="empty-state__icon" aria-hidden="true">◷</span>
        <h2>Appointments are coming up</h2>
        <p>Once connected to your clinic account, your bookings will be listed here.</p>
      </div>
    </section>
  );
}
