import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const home = { devotee: '/my-bookings', organizer: '/organizer', admin: '/admin' };

  return (
    <nav className="navbar navbar-expand-md app-nav">
      <div className="container">
        <Link to="/" className="brand">DarshanEase</Link>
        <button className="navbar-toggler border-0" data-bs-toggle="collapse" data-bs-target="#nav" aria-label="Toggle menu">
          <span className="navbar-toggler-icon" style={{ filter: 'invert(1)' }}></span>
        </button>
        <div className="collapse navbar-collapse" id="nav">
          <ul className="navbar-nav ms-auto align-items-md-center gap-md-2">
            <li className="nav-item"><NavLink className="nav-link" to="/" end>Temples</NavLink></li>
            {user?.role === 'devotee' && <li className="nav-item"><NavLink className="nav-link" to="/my-bookings">My bookings</NavLink></li>}
            {user?.role === 'organizer' && <li className="nav-item"><NavLink className="nav-link" to="/organizer">Organizer dashboard</NavLink></li>}
            {user?.role === 'admin' && <li className="nav-item"><NavLink className="nav-link" to="/admin">Admin dashboard</NavLink></li>}
            {!user ? (
              <>
                <li className="nav-item"><NavLink className="nav-link" to="/login">Log in</NavLink></li>
                <li className="nav-item"><Link className="btn btn-saffron btn-sm" to="/register">Sign up</Link></li>
              </>
            ) : (
              <>
                <li className="nav-item"><span className="nav-link">{user.name}</span></li>
                <li className="nav-item">
                  <button className="btn btn-outline-light btn-sm" onClick={() => { logout(); navigate('/'); }}>Log out</button>
                </li>
              </>
            )}
          </ul>
        </div>
      </div>
    </nav>
  );
}
