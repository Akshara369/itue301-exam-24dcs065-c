import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

export default function LoginPage() {
  const { token, user, role, login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (token) {
    const firstName = user?.name?.trim().split(/\s+/)[0];
    const isDoctor = role === 'doctor';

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
              <li>{isDoctor ? 'Review patient visit updates' : 'Pick a time that suits you'}</li>
              <li>{isDoctor ? 'Keep care moving forward' : 'Follow each booking in one place'}</li>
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

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message || 'Unable to log in. Please check your details.');
      }

      const tokenValue = result.token || result.data?.token;
      const user = result.user || result.data?.user || {};
      const role = user.role || result.role || result.data?.role;
      if (!tokenValue) throw new Error('The server did not return an authentication token.');
      login({ user, token: tokenValue, role });
      navigate(role === 'doctor' ? '/doctor' : '/book', { replace: true });
    } catch (requestError) {
      setError(requestError.message || 'Unable to connect to the server.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-home">
      <section className="login-layout login-hero">
        <div className="login-intro">
          <p className="hero-kicker"><span aria-hidden="true" /> PATIENT-FIRST APPOINTMENT CARE</p>
          <h1>Good care starts with a plan that works for you.</h1>
          <p>Find a specialist, book a visit, and keep the details close at hand—without the extra back and forth.</p>
          <div className="hero-chips" aria-label="MediSlot features">
            <span>In-person visits</span>
            <span>Video appointments</span>
            <span>Clear updates</span>
          </div>
        </div>
        <form className="panel login-form" onSubmit={handleSubmit}>
          <div>
            <p className="eyebrow">WELCOME TO MEDISLOT</p>
            <h2>Sign in</h2>
            <p className="muted">Enter your account details to continue.</p>
          </div>
          <label>
            Email address
            <input
              autoComplete="email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </label>
          <label>
            Password
            <input
              autoComplete="current-password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
          </label>
          {error && <p className="form-message form-message--error" role="alert">{error}</p>}
          <button className="button button--primary button--full" disabled={loading} type="submit">
            {loading ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
      </section>
      <section className="service-steps" aria-label="How MediSlot works">
        <article className="service-step">
          <span>01</span>
          <div><h2>Choose your doctor</h2><p>Explore available specialists and their consultation fees.</p></div>
        </article>
        <article className="service-step">
          <span>02</span>
          <div><h2>Pick a time</h2><p>Select a date, time slot, and visit type that suits you.</p></div>
        </article>
        <article className="service-step">
          <span>03</span>
          <div><h2>Stay in the loop</h2><p>See your appointment details and status in one place.</p></div>
        </article>
      </section>
    </div>
  );
}
