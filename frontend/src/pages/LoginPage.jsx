import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

export default function LoginPage() {
  const { token, login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (token) {
    return (
      <section className="welcome-panel">
        <p className="eyebrow">Welcome back</p>
        <h1>Your care, made simple.</h1>
        <p>Book a visit or keep track of your upcoming clinic appointments.</p>
        <button
          className="button button--primary"
          type="button"
          onClick={() => navigate('/book')}
        >
          Book an appointment
        </button>
      </section>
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
    <section className="login-layout">
      <div className="login-intro">
        <p className="eyebrow">Your health, on your schedule</p>
        <h1>Care that fits your day.</h1>
        <p>Book trusted specialists and keep every appointment in one place.</p>
        <div className="intro-note">
          <span className="intro-note__icon" aria-hidden="true">✦</span>
          <span>Simple booking. Clear next steps.</span>
        </div>
      </div>
      <form className="panel login-form" onSubmit={handleSubmit}>
        <div>
          <p className="eyebrow">MediSlot account</p>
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
  );
}
