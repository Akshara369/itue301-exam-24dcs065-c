import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function HomePage() {
  const { token, role, user } = useAuth();

  if (token && role !== 'patient' && role !== 'doctor') {
    return (
      <section className="home-access panel">
        <p className="eyebrow">MediSlot workspace</p>
        <h1>This account does not have a workspace yet.</h1>
        <p>Please contact your administrator if you think you should have access.</p>
      </section>
    );
  }

  if (token) {
    const isDoctor = role === 'doctor';
    const firstName = user?.name?.trim().split(/\s+/)[0];

    return (
      <div className="dashboard-home">
        <section className="dashboard-hero panel">
          <div className="dashboard-hero__content">
            <p className="eyebrow">{isDoctor ? 'Clinical workspace' : 'Your patient portal'}</p>
            <h1>
              {isDoctor
                ? `Welcome back${firstName ? `, ${firstName}` : ''}.`
                : 'A simpler way to manage your care.'}
            </h1>
            <p>
              {isDoctor
                ? 'Your clinic tools and appointment updates are ready when you are.'
                : 'Find a specialist, book a visit, and keep the details close at hand—without the extra back and forth.'}
            </p>
            <div className="dashboard-hero__actions">
              {isDoctor ? (
                <Link className="button button--primary" to="/doctor">Open doctor panel</Link>
              ) : (
                <>
                  <Link className="button button--primary" to="/book">Book an appointment</Link>
                  <Link className="button button--outline" to="/my-appointments">View my appointments</Link>
                </>
              )}
            </div>
          </div>
          <aside className="dashboard-guide">
            <span className="dashboard-guide__icon" aria-hidden="true">✦</span>
            <p className="eyebrow">{isDoctor ? 'At a glance' : 'Care, made simple'}</p>
            <h2>{isDoctor ? 'Your clinic workspace' : 'From search to visit'}</h2>
            <ul>
              <li>{isDoctor ? 'Open your doctor panel' : 'Choose an available specialist'}</li>
              <li>{isDoctor ? 'Review the visit status tools' : 'Pick a time that suits you'}</li>
              <li>{isDoctor ? 'Continue to your clinical workspace' : 'Follow each booking in one place'}</li>
            </ul>
          </aside>
        </section>

        {!isDoctor && (
          <section className="dashboard-card-grid" aria-label="Appointment shortcuts">
            <Link className="dashboard-card" to="/book">
              <span className="dashboard-card__label">GET STARTED</span>
              <span className="dashboard-card__icon" aria-hidden="true">＋</span>
              <h2>Find a specialist</h2>
              <p>Browse available doctors and choose a visit time.</p>
              <span className="dashboard-card__link">Book a visit <span aria-hidden="true">→</span></span>
            </Link>
            <Link className="dashboard-card" to="/my-appointments">
              <span className="dashboard-card__label">YOUR VISITS</span>
              <span className="dashboard-card__icon dashboard-card__icon--blue" aria-hidden="true">◷</span>
              <h2>Appointments</h2>
              <p>Review booking details and the latest status.</p>
              <span className="dashboard-card__link">View appointments <span aria-hidden="true">→</span></span>
            </Link>
            <article className="dashboard-card dashboard-card--note">
              <span className="dashboard-card__label">VISIT OPTIONS</span>
              <span className="dashboard-card__icon dashboard-card__icon--gold" aria-hidden="true">✧</span>
              <h2>Care that fits</h2>
              <p>Choose an in-person appointment or a video visit when available.</p>
            </article>
          </section>
        )}
      </div>
    );
  }

  return (
    <div className="login-home landing-home">
      <section className="login-hero landing-hero">
        <div className="login-intro landing-hero__copy">
          <p className="hero-kicker"><span aria-hidden="true" /> PATIENT-FIRST APPOINTMENT CARE</p>
          <h1>Make your next visit a little simpler.</h1>
          <p>Find an available specialist, choose a visit time, and keep your appointment details together with MediSlot.</p>
          <div className="landing-actions">
            <Link className="button button--primary" to="/login">Sign in to MediSlot</Link>
            <a className="button button--outline" href="#how-it-works">How it works</a>
          </div>
          <div className="hero-chips" aria-label="MediSlot features">
            <span>In-person visits</span>
            <span>Video appointments</span>
            <span>Clear updates</span>
          </div>
        </div>
        <aside className="dashboard-guide landing-guide">
          <span className="dashboard-guide__icon" aria-hidden="true">✦</span>
          <p className="eyebrow">A calmer care journey</p>
          <h2>Your visit, step by step</h2>
          <ul>
            <li>Choose an available specialist</li>
            <li>Select a date, time, and visit type</li>
            <li>Check your booking details any time</li>
          </ul>
        </aside>
      </section>

      <section className="service-steps" id="how-it-works" aria-label="How MediSlot works">
        <article className="service-step">
          <span>01</span>
          <div><h2>Find a specialist</h2><p>Review available doctors and consultation fees.</p></div>
        </article>
        <article className="service-step">
          <span>02</span>
          <div><h2>Choose your visit</h2><p>Select an appointment time and visit format.</p></div>
        </article>
        <article className="service-step">
          <span>03</span>
          <div><h2>Keep details close</h2><p>Return to your account to check appointment updates.</p></div>
        </article>
      </section>
    </div>
  );
}
