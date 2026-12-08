import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { token, role, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/', { replace: true });
  }

  return (
    <header className="site-header">
      <Link className="brand" to="/" aria-label="MediSlot home">
        <span className="brand-mark" aria-hidden="true">+</span>
        <span className="brand-copy">
          <strong>MediSlot</strong>
          <small>CLINIC APPOINTMENTS</small>
        </span>
      </Link>
      <nav className="main-nav" aria-label="Main navigation">
        {token ? (
          <>
            <NavLink to="/" end>Home</NavLink>
            {role === 'doctor' ? (
              <NavLink to="/doctor">Doctor panel</NavLink>
            ) : role === 'patient' ? (
              <>
                <NavLink to="/book">Book appointment</NavLink>
                <NavLink to="/my-appointments">My appointments</NavLink>
              </>
            ) : null}
            <button
              className="nav-logout"
              type="button"
              onClick={handleLogout}
              aria-label="Log out"
              title="Log out"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M10 17l5-5-5-5" />
                <path d="M15 12H3" />
                <path d="M12 3h7a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-7" />
              </svg>
            </button>
          </>
        ) : (
          <>
            <NavLink to="/" end>Home</NavLink>
            <NavLink to="/login">Log in</NavLink>
          </>
        )}
      </nav>
    </header>
  );
}
