import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Login: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await login({ email, password });
      navigate('/bookings');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Login fallito');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <div className="card" style={{ maxWidth: '400px', margin: '40px auto' }}>
        <h1 style={{ marginBottom: '24px' }}>Login</h1>
        <form onSubmit={handleSubmit}>
          <div>
            <label className="label">Email</label>
            <input
              type="email"
              className="input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="label">Password</label>
            <input
              type="password"
              className="input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          {error && <div className="error">{error}</div>}
          <button type="submit" className="button" disabled={loading} style={{ width: '100%' }}>
            {loading ? 'Caricamento...' : 'Accedi'}
          </button>
        </form>
        <p style={{ marginTop: '16px', textAlign: 'center' }}>
          Non hai un account? <Link to="/register">Registrati</Link>
        </p>
        <p style={{ marginTop: '8px', textAlign: 'center', fontSize: '14px', color: '#666' }}>
          Admin test: admin@hotel.com / admin123
        </p>
      </div>
    </div>
  );
};

export default Login;
