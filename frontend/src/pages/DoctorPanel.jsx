export default function DoctorPanel() {
  return (
    <section className="content-page content-page--doctor">
      <div className="page-heading">
        <p className="eyebrow">Clinical workspace</p>
        <h1>Doctor panel</h1>
        <p>Manage your clinic availability and patient visits.</p>
      </div>
      <div className="panel placeholder-panel">
        <span className="placeholder-panel__icon" aria-hidden="true">✚</span>
        <div>
          <h2>Status updates</h2>
          <p>Appointment status tools will be available here.</p>
        </div>
      </div>
    </section>
  );
}
