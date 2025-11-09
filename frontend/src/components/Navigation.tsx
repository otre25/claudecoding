import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navigation: React.FC = () => {
  const { isAuthenticated, isAdmin, user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="nav">
      <div>
        <Link to="/" style={{ fontSize: '20px', fontWeight: 'bold' }}>
          Hotel Self Check-in
        </Link>
      </div>
      <div>
        <Link to="/rooms">Camere</Link>
        {isAuthenticated ? (
          <>
            <Link to="/bookings">Le mie prenotazioni</Link>
            {isAdmin && <Link to="/admin">Admin</Link>}
            <span style={{ marginLeft: '16px' }}>Ciao, {user?.firstName}</span>
            <button
              onClick={handleLogout}
              className="button button-secondary"
              style={{ marginLeft: '12px', padding: '6px 12px' }}
            >
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register">Registrati</Link>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navigation;
