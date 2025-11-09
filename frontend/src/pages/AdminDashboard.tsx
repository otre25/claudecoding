import React, { useState, useEffect } from 'react';
import { adminApi } from '../services/api';

const AdminDashboard: React.FC = () => {
  const [stats, setStats] = useState<any>(null);
  const [bookings, setBookings] = useState<any[]>([]);
  const [selectedStatus, setSelectedStatus] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadDashboard();
  }, []);

  useEffect(() => {
    loadBookings();
  }, [selectedStatus]);

  const loadDashboard = async () => {
    try {
      const response = await adminApi.getDashboard();
      setStats(response.data.data);
    } catch (err) {
      setError('Errore nel caricamento delle statistiche');
    } finally {
      setLoading(false);
    }
  };

  const loadBookings = async () => {
    try {
      const response = await adminApi.getAllBookings(selectedStatus);
      setBookings(response.data.data || []);
    } catch (err) {
      setError('Errore nel caricamento delle prenotazioni');
    }
  };

  const updateBookingStatus = async (bookingId: string, status: string) => {
    try {
      await adminApi.updateBookingStatus(bookingId, status);
      await loadBookings();
      await loadDashboard();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Errore nell\'aggiornamento');
    }
  };

  const addCharge = async (bookingId: string) => {
    const description = prompt('Descrizione della spesa:');
    if (!description) return;

    const amountStr = prompt('Importo (€):');
    if (!amountStr) return;

    const amount = parseFloat(amountStr);
    if (isNaN(amount) || amount <= 0) {
      alert('Importo non valido');
      return;
    }

    try {
      await adminApi.addCharge(bookingId, description, amount);
      alert('Spesa aggiunta con successo');
      await loadBookings();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Errore nell\'aggiunta della spesa');
    }
  };

  if (loading) {
    return <div className="container loading">Caricamento...</div>;
  }

  return (
    <div className="container">
      <h1 style={{ marginBottom: '24px' }}>Dashboard Admin</h1>

      {error && <div className="error">{error}</div>}

      {stats && (
        <div className="grid">
          <div className="card">
            <h3 style={{ marginBottom: '8px', color: '#666' }}>Ospiti Attuali</h3>
            <p style={{ fontSize: '32px', fontWeight: 'bold', color: '#007bff' }}>
              {stats.current_guests || 0}
            </p>
          </div>

          <div className="card">
            <h3 style={{ marginBottom: '8px', color: '#666' }}>Arrivi Oggi</h3>
            <p style={{ fontSize: '32px', fontWeight: 'bold', color: '#28a745' }}>
              {stats.arrivals_today || 0}
            </p>
          </div>

          <div className="card">
            <h3 style={{ marginBottom: '8px', color: '#666' }}>Partenze Oggi</h3>
            <p style={{ fontSize: '32px', fontWeight: 'bold', color: '#ffc107' }}>
              {stats.departures_today || 0}
            </p>
          </div>

          <div className="card">
            <h3 style={{ marginBottom: '8px', color: '#666' }}>Camere Disponibili</h3>
            <p style={{ fontSize: '32px', fontWeight: 'bold', color: '#17a2b8' }}>
              {stats.available_rooms || 0}
            </p>
          </div>

          <div className="card">
            <h3 style={{ marginBottom: '8px', color: '#666' }}>Camere Occupate</h3>
            <p style={{ fontSize: '32px', fontWeight: 'bold', color: '#dc3545' }}>
              {stats.occupied_rooms || 0}
            </p>
          </div>

          <div className="card">
            <h3 style={{ marginBottom: '8px', color: '#666' }}>Ricavi (30gg)</h3>
            <p style={{ fontSize: '32px', fontWeight: 'bold', color: '#28a745' }}>
              €{parseFloat(stats.revenue_30_days || 0).toFixed(2)}
            </p>
          </div>
        </div>
      )}

      <div className="card" style={{ marginTop: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h2>Prenotazioni</h2>
          <select
            className="input"
            style={{ width: 'auto', marginBottom: 0 }}
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
          >
            <option value="">Tutte</option>
            <option value="pending">In attesa</option>
            <option value="confirmed">Confermate</option>
            <option value="checked_in">Check-in effettuato</option>
            <option value="checked_out">Check-out effettuato</option>
            <option value="cancelled">Cancellate</option>
          </select>
        </div>

        {bookings.length === 0 ? (
          <p style={{ textAlign: 'center', color: '#666' }}>Nessuna prenotazione trovata</p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid #ddd' }}>
                  <th style={{ padding: '12px', textAlign: 'left' }}>ID</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Ospite</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Camera</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Check-in</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Check-out</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Stato</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Totale</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Azioni</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map((booking) => (
                  <tr key={booking.id} style={{ borderBottom: '1px solid #eee' }}>
                    <td style={{ padding: '12px' }}>{booking.id.substring(0, 8)}</td>
                    <td style={{ padding: '12px' }}>
                      {booking.first_name} {booking.last_name}
                      <br />
                      <small style={{ color: '#666' }}>{booking.email}</small>
                    </td>
                    <td style={{ padding: '12px' }}>
                      {booking.room_number}
                      <br />
                      <small style={{ color: '#666' }}>{booking.room_type}</small>
                    </td>
                    <td style={{ padding: '12px' }}>
                      {new Date(booking.check_in_date).toLocaleDateString('it-IT')}
                    </td>
                    <td style={{ padding: '12px' }}>
                      {new Date(booking.check_out_date).toLocaleDateString('it-IT')}
                    </td>
                    <td style={{ padding: '12px' }}>
                      <span className={`status-badge status-${booking.status}`}>
                        {booking.status}
                      </span>
                    </td>
                    <td style={{ padding: '12px' }}>€{parseFloat(booking.total_amount).toFixed(2)}</td>
                    <td style={{ padding: '12px' }}>
                      <select
                        className="input"
                        style={{ width: 'auto', marginBottom: 0, fontSize: '14px', padding: '4px 8px' }}
                        value={booking.status}
                        onChange={(e) => updateBookingStatus(booking.id, e.target.value)}
                      >
                        <option value="pending">In attesa</option>
                        <option value="confirmed">Confermata</option>
                        <option value="checked_in">Check-in</option>
                        <option value="checked_out">Check-out</option>
                        <option value="cancelled">Cancellata</option>
                      </select>
                      {booking.status === 'checked_in' && (
                        <button
                          className="button"
                          onClick={() => addCharge(booking.id)}
                          style={{ marginTop: '4px', padding: '4px 8px', fontSize: '12px' }}
                        >
                          + Spesa
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
