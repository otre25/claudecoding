import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Booking } from 'shared';
import { bookingsApi } from '../services/api';

const Bookings: React.FC = () => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    loadBookings();
  }, []);

  const loadBookings = async () => {
    try {
      const response = await bookingsApi.getMyBookings();
      setBookings(response.data.data || []);
    } catch (err) {
      setError('Errore nel caricamento delle prenotazioni');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (bookingId: string) => {
    if (!confirm('Sei sicuro di voler cancellare questa prenotazione?')) {
      return;
    }

    try {
      await bookingsApi.cancel(bookingId);
      await loadBookings();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Errore nella cancellazione');
    }
  };

  const canCheckIn = (booking: Booking) => {
    const now = new Date();
    const checkIn = new Date(booking.checkInDate);
    const oneDayBefore = new Date(checkIn.getTime() - 24 * 60 * 60 * 1000);
    return (
      (booking.status === 'pending' || booking.status === 'confirmed') &&
      now >= oneDayBefore
    );
  };

  const canCheckOut = (booking: Booking) => {
    return booking.status === 'checked_in';
  };

  if (loading) {
    return <div className="container loading">Caricamento...</div>;
  }

  return (
    <div className="container">
      <h1 style={{ marginBottom: '24px' }}>Le Mie Prenotazioni</h1>

      {error && <div className="error">{error}</div>}

      {bookings.length === 0 ? (
        <div className="card">
          <p style={{ textAlign: 'center', color: '#666' }}>
            Non hai ancora effettuato prenotazioni
          </p>
          <div style={{ textAlign: 'center', marginTop: '16px' }}>
            <button className="button" onClick={() => navigate('/rooms')}>
              Prenota una Camera
            </button>
          </div>
        </div>
      ) : (
        <div className="grid">
          {bookings.map((booking) => (
            <div key={booking.id} className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
                <h3>Prenotazione #{booking.id.substring(0, 8)}</h3>
                <span className={`status-badge status-${booking.status}`}>
                  {booking.status === 'pending' && 'In attesa'}
                  {booking.status === 'confirmed' && 'Confermata'}
                  {booking.status === 'checked_in' && 'Check-in effettuato'}
                  {booking.status === 'checked_out' && 'Check-out effettuato'}
                  {booking.status === 'cancelled' && 'Cancellata'}
                </span>
              </div>

              <p style={{ marginBottom: '8px' }}>
                <strong>Check-in:</strong> {new Date(booking.checkInDate).toLocaleDateString('it-IT')}
              </p>
              <p style={{ marginBottom: '8px' }}>
                <strong>Check-out:</strong> {new Date(booking.checkOutDate).toLocaleDateString('it-IT')}
              </p>
              <p style={{ marginBottom: '8px' }}>
                <strong>Ospiti:</strong> {booking.numberOfGuests}
              </p>
              <p style={{ marginBottom: '8px' }}>
                <strong>Totale:</strong> €{booking.totalAmount.toFixed(2)}
              </p>

              {booking.specialRequests && (
                <p style={{ marginBottom: '8px', fontSize: '14px', color: '#666' }}>
                  <strong>Richieste speciali:</strong> {booking.specialRequests}
                </p>
              )}

              {booking.accessCode && (
                <div style={{ marginTop: '16px', padding: '12px', backgroundColor: '#d4edda', borderRadius: '4px' }}>
                  <p style={{ marginBottom: '4px' }}><strong>Codice di accesso:</strong></p>
                  <p style={{ fontSize: '24px', fontWeight: 'bold', color: '#155724' }}>
                    {booking.accessCode}
                  </p>
                </div>
              )}

              {booking.qrCode && (
                <div style={{ marginTop: '12px', textAlign: 'center' }}>
                  <img src={booking.qrCode} alt="QR Code" style={{ maxWidth: '200px' }} />
                </div>
              )}

              <div style={{ marginTop: '16px', display: 'flex', gap: '8px' }}>
                {canCheckIn(booking) && (
                  <button
                    className="button"
                    onClick={() => navigate(`/checkin/${booking.id}`)}
                  >
                    Effettua Check-in
                  </button>
                )}

                {canCheckOut(booking) && (
                  <button
                    className="button"
                    onClick={() => navigate(`/checkout/${booking.id}`)}
                  >
                    Effettua Check-out
                  </button>
                )}

                {(booking.status === 'pending' || booking.status === 'confirmed') && (
                  <button
                    className="button button-danger"
                    onClick={() => handleCancel(booking.id)}
                  >
                    Cancella
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Bookings;
