import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { checkinApi, bookingsApi } from '../services/api';

const CheckIn: React.FC = () => {
  const { bookingId } = useParams<{ bookingId: string }>();
  const navigate = useNavigate();

  const [booking, setBooking] = useState<any>(null);
  const [documents, setDocuments] = useState<FileList | null>(null);
  const [signature, setSignature] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);

  useEffect(() => {
    loadBooking();
  }, [bookingId]);

  const loadBooking = async () => {
    try {
      const response = await bookingsApi.getById(bookingId!);
      setBooking(response.data.data);
    } catch (err) {
      setError('Errore nel caricamento della prenotazione');
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setDocuments(e.target.files);
  };

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    setIsDrawing(true);
    ctx.beginPath();
    ctx.moveTo(e.clientX - rect.left, e.clientY - rect.top);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.lineTo(e.clientX - rect.left, e.clientY - rect.top);
    ctx.stroke();
  };

  const stopDrawing = () => {
    setIsDrawing(false);
    const canvas = canvasRef.current;
    if (canvas) {
      setSignature(canvas.toDataURL());
    }
  };

  const clearSignature = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setSignature('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!documents || documents.length === 0) {
      setError('Carica almeno un documento di identità');
      return;
    }

    if (!signature) {
      setError('Firma il contratto prima di procedere');
      return;
    }

    setLoading(true);

    try {
      const formData = new FormData();
      for (let i = 0; i < documents.length; i++) {
        formData.append('documents', documents[i]);
      }
      formData.append('signatureData', signature);

      const response = await checkinApi.performCheckIn(bookingId!, formData);

      setSuccess('Check-in completato con successo!');
      setTimeout(() => {
        navigate('/bookings');
      }, 2000);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Errore durante il check-in');
    } finally {
      setLoading(false);
    }
  };

  if (!booking) {
    return <div className="container loading">Caricamento...</div>;
  }

  return (
    <div className="container">
      <h1 style={{ marginBottom: '24px' }}>Check-in</h1>

      <div className="card">
        <h3 style={{ marginBottom: '16px' }}>Dettagli Prenotazione</h3>
        <p><strong>Check-in:</strong> {new Date(booking.checkInDate).toLocaleDateString('it-IT')}</p>
        <p><strong>Check-out:</strong> {new Date(booking.checkOutDate).toLocaleDateString('it-IT')}</p>
        <p><strong>Ospiti:</strong> {booking.numberOfGuests}</p>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="card">
          <h3 style={{ marginBottom: '16px' }}>1. Carica Documenti</h3>
          <p style={{ marginBottom: '12px', color: '#666' }}>
            Carica una foto o scansione del tuo documento di identità (carta d'identità, passaporto o patente)
          </p>
          <input
            type="file"
            accept="image/*,application/pdf"
            multiple
            onChange={handleFileChange}
            className="input"
          />
          {documents && (
            <p style={{ marginTop: '8px', color: '#28a745' }}>
              {documents.length} {documents.length === 1 ? 'documento caricato' : 'documenti caricati'}
            </p>
          )}
        </div>

        <div className="card">
          <h3 style={{ marginBottom: '16px' }}>2. Firma il Contratto</h3>
          <p style={{ marginBottom: '12px', color: '#666' }}>
            Firma nel riquadro sottostante per accettare i termini e condizioni
          </p>

          <div style={{ marginBottom: '12px', padding: '16px', backgroundColor: '#f8f9fa', borderRadius: '4px' }}>
            <h4>Termini e Condizioni</h4>
            <ul style={{ marginLeft: '20px', marginTop: '8px' }}>
              <li>Il check-out deve essere effettuato entro le ore 11:00</li>
              <li>È vietato fumare nelle camere</li>
              <li>Gli animali domestici non sono ammessi</li>
              <li>Eventuali danni alla camera saranno addebitati</li>
            </ul>
          </div>

          <canvas
            ref={canvasRef}
            width={500}
            height={200}
            onMouseDown={startDrawing}
            onMouseMove={draw}
            onMouseUp={stopDrawing}
            onMouseLeave={stopDrawing}
            style={{
              border: '2px solid #ddd',
              borderRadius: '4px',
              cursor: 'crosshair',
              width: '100%',
              maxWidth: '500px'
            }}
          />

          <button
            type="button"
            className="button button-secondary"
            onClick={clearSignature}
            style={{ marginTop: '12px' }}
          >
            Cancella Firma
          </button>
        </div>

        {error && <div className="error">{error}</div>}
        {success && <div className="success">{success}</div>}

        <button
          type="submit"
          className="button"
          disabled={loading}
          style={{ width: '100%', padding: '16px', fontSize: '18px' }}
        >
          {loading ? 'Elaborazione...' : 'Completa Check-in'}
        </button>
      </form>
    </div>
  );
};

export default CheckIn;
