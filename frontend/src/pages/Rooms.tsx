import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Room } from 'shared';
import { roomsApi, bookingsApi } from '../services/api';
import { useAuth } from '../context/AuthContext';

const Rooms: React.FC = () => {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [checkInDate, setCheckInDate] = useState('');
  const [checkOutDate, setCheckOutDate] = useState('');
  const [numberOfGuests, setNumberOfGuests] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [bookingRoom, setBookingRoom] = useState<string | null>(null);
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    loadRooms();
  }, []);

  const loadRooms = async () => {
    try {
      const response = await roomsApi.getAll();
      setRooms(response.data.data || []);
    } catch (err) {
      setError('Errore nel caricamento delle camere');
    }
  };

  const searchAvailableRooms = async () => {
    if (!checkInDate || !checkOutDate) {
      setError('Seleziona le date di check-in e check-out');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await roomsApi.getAvailable(checkInDate, checkOutDate);
      setRooms(response.data.data || []);
      if (response.data.data?.length === 0) {
        setError('Nessuna camera disponibile per le date selezionate');
      }
    } catch (err) {
      setError('Errore nella ricerca delle camere');
    } finally {
      setLoading(false);
    }
  };

  const handleBooking = async (roomId: string) => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    if (!checkInDate || !checkOutDate) {
      setError('Seleziona le date di check-in e check-out');
      return;
    }

    setBookingRoom(roomId);
    setError('');
    setSuccess('');

    try {
      await bookingsApi.create({
        roomId,
        checkInDate,
        checkOutDate,
        numberOfGuests
      });

      setSuccess('Prenotazione effettuata con successo!');
      setTimeout(() => {
        navigate('/bookings');
      }, 2000);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Errore nella prenotazione');
    } finally {
      setBookingRoom(null);
    }
  };

  return (
    <div className="container">
      <h1 style={{ marginBottom: '24px' }}>Camere Disponibili</h1>

      <div className="card">
        <h3 style={{ marginBottom: '16px' }}>Cerca Disponibilità</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
          <div>
            <label className="label">Check-in</label>
            <input
              type="date"
              className="input"
              value={checkInDate}
              onChange={(e) => setCheckInDate(e.target.value)}
              min={new Date().toISOString().split('T')[0]}
            />
          </div>
          <div>
            <label className="label">Check-out</label>
            <input
              type="date"
              className="input"
              value={checkOutDate}
              onChange={(e) => setCheckOutDate(e.target.value)}
              min={checkInDate || new Date().toISOString().split('T')[0]}
            />
          </div>
          <div>
            <label className="label">Numero Ospiti</label>
            <input
              type="number"
              className="input"
              value={numberOfGuests}
              onChange={(e) => setNumberOfGuests(parseInt(e.target.value))}
              min={1}
              max={10}
            />
          </div>
          <div style={{ display: 'flex', alignItems: 'flex-end' }}>
            <button className="button" onClick={searchAvailableRooms} disabled={loading}>
              {loading ? 'Ricerca...' : 'Cerca'}
            </button>
          </div>
        </div>
        {error && <div className="error" style={{ marginTop: '16px' }}>{error}</div>}
        {success && <div className="success" style={{ marginTop: '16px' }}>{success}</div>}
      </div>

      <div className="grid" style={{ marginTop: '24px' }}>
        {rooms.map((room) => (
          <div key={room.id} className="room-card">
            <h3 style={{ marginBottom: '8px' }}>Camera {room.roomNumber}</h3>
            <p style={{ marginBottom: '8px' }}>
              <strong>Tipo:</strong> {room.type}
            </p>
            <p style={{ marginBottom: '8px' }}>
              <strong>Piano:</strong> {room.floor}
            </p>
            <p style={{ marginBottom: '8px' }}>
              <strong>Capacità:</strong> {room.capacity} {room.capacity === 1 ? 'ospite' : 'ospiti'}
            </p>
            <p style={{ marginBottom: '8px' }}>
              <strong>Prezzo:</strong> €{room.pricePerNight}/notte
            </p>
            <p style={{ marginBottom: '12px', fontSize: '14px', color: '#666' }}>
              {room.description}
            </p>
            {room.amenities && room.amenities.length > 0 && (
              <div style={{ marginBottom: '12px' }}>
                <strong>Servizi:</strong>
                <div style={{ marginTop: '4px' }}>
                  {room.amenities.map((amenity, idx) => (
                    <span
                      key={idx}
                      style={{
                        display: 'inline-block',
                        padding: '2px 8px',
                        margin: '2px',
                        backgroundColor: '#e9ecef',
                        borderRadius: '4px',
                        fontSize: '12px'
                      }}
                    >
                      {amenity}
                    </span>
                  ))}
                </div>
              </div>
            )}
            <div>
              <span className={`status-badge status-${room.status}`}>
                {room.status === 'available' ? 'Disponibile' : room.status}
              </span>
            </div>
            {room.status === 'available' && (
              <button
                className="button"
                onClick={() => handleBooking(room.id)}
                disabled={bookingRoom === room.id}
                style={{ marginTop: '12px', width: '100%' }}
              >
                {bookingRoom === room.id ? 'Prenotazione...' : 'Prenota'}
              </button>
            )}
          </div>
        ))}
      </div>

      {rooms.length === 0 && !loading && (
        <div style={{ textAlign: 'center', padding: '40px', color: '#666' }}>
          Nessuna camera trovata
        </div>
      )}
    </div>
  );
};

export default Rooms;
