import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Home: React.FC = () => {
  const { isAuthenticated } = useAuth();

  return (
    <div className="container">
      <div style={{ textAlign: 'center', padding: '60px 20px' }}>
        <h1 style={{ fontSize: '48px', marginBottom: '24px' }}>
          Benvenuto al Self Check-in
        </h1>
        <p style={{ fontSize: '20px', marginBottom: '40px', color: '#666' }}>
          Effettua il check-in e check-out in modo autonomo e veloce
        </p>

        <div className="grid" style={{ marginTop: '60px' }}>
          <div className="card">
            <h2 style={{ marginBottom: '16px' }}>📱 Self Check-in</h2>
            <p style={{ marginBottom: '16px' }}>
              Carica i tuoi documenti, firma il contratto digitalmente e ricevi il codice di accesso alla camera
            </p>
          </div>

          <div className="card">
            <h2 style={{ marginBottom: '16px' }}>🚪 Self Check-out</h2>
            <p style={{ marginBottom: '16px' }}>
              Completa il check-out in pochi click, visualizza il riepilogo delle spese e paga online
            </p>
          </div>

          <div className="card">
            <h2 style={{ marginBottom: '16px' }}>🏨 Prenota Online</h2>
            <p style={{ marginBottom: '16px' }}>
              Scegli la tua camera preferita e prenota direttamente dal nostro sito
            </p>
          </div>
        </div>

        <div style={{ marginTop: '60px' }}>
          {isAuthenticated ? (
            <>
              <Link to="/rooms">
                <button className="button" style={{ fontSize: '18px', padding: '16px 32px' }}>
                  Prenota una Camera
                </button>
              </Link>
              <Link to="/bookings" style={{ marginLeft: '16px' }}>
                <button className="button button-secondary" style={{ fontSize: '18px', padding: '16px 32px' }}>
                  Le Mie Prenotazioni
                </button>
              </Link>
            </>
          ) : (
            <>
              <Link to="/register">
                <button className="button" style={{ fontSize: '18px', padding: '16px 32px' }}>
                  Inizia Ora
                </button>
              </Link>
              <Link to="/rooms" style={{ marginLeft: '16px' }}>
                <button className="button button-secondary" style={{ fontSize: '18px', padding: '16px 32px' }}>
                  Vedi le Camere
                </button>
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Home;
