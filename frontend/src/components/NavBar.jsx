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
        <span>MediSlot</span>
      </Link>
      <nav className="main-nav" aria-label="Main navigation">
        {token ? (
          <>
            {role === 'doctor' ? (
              <NavLink to="/doctor">Doctor panel</NavLink>
            ) : (
              <>
                <NavLink to="/book">Book appointment</NavLink>
                <NavLink to="/my-appointments">My appointments</NavLink>
              </>
            )}
            <button className="nav-logout" type="button" onClick={handleLogout}>Log out</button>
          </>
        ) : (
          <NavLink to="/">Log in</NavLink>
        )}
      </nav>
    </header>
  );
}
