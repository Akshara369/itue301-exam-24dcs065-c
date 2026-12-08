import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

export default function LoginPage() {
  const { token, role, login } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (token) {
    return <Navigate to={role === 'doctor' ? '/doctor' : '/'} replace />;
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
      const requestedPath = location.state?.from?.pathname;
      const patientPaths = ['/book', '/my-appointments'];
      const destination = role === 'doctor'
        ? '/doctor'
        : role === 'patient' && patientPaths.includes(requestedPath)
          ? requestedPath
          : '/';
      navigate(destination, { replace: true });
    } catch (requestError) {
      setError(requestError.message || 'Unable to connect to the server.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="login-layout login-hero login-page">
      <div className="login-intro">
        <p className="hero-kicker"><span aria-hidden="true" /> YOUR CARE, ALL IN ONE PLACE</p>
        <h1>Welcome back to MediSlot.</h1>
        <p>Sign in to book a visit, follow your appointments, and keep your care details close at hand.</p>
        <Link className="login-home-link" to="/">← Back to home</Link>
      </div>
      <form className="panel login-form" onSubmit={handleSubmit}>
        <div>
          <p className="eyebrow">PATIENT & DOCTOR ACCESS</p>
          <h2>Sign in</h2>
          <p className="muted">Use the email and password for your MediSlot account.</p>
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
  );
}
