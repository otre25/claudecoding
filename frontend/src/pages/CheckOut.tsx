import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { checkoutApi, bookingsApi } from '../services/api';

const CheckOut: React.FC = () => {
  const { bookingId } = useParams<{ bookingId: string }>();
  const navigate = useNavigate();

  const [booking, setBooking] = useState<any>(null);
  const [invoice, setInvoice] = useState<any>(null);
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    loadBookingAndInvoice();
  }, [bookingId]);

  const loadBookingAndInvoice = async () => {
    try {
      const [bookingResponse, invoiceResponse] = await Promise.all([
        bookingsApi.getById(bookingId!),
        checkoutApi.getInvoice(bookingId!)
      ]);

      setBooking(bookingResponse.data.data);
      setInvoice(invoiceResponse.data.data?.invoice);
    } catch (err) {
      setError('Errore nel caricamento dei dati');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      await checkoutApi.performCheckOut(bookingId!, paymentMethod);
      setSuccess('Check-out completato con successo!');
      setTimeout(() => {
        navigate('/bookings');
      }, 2000);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Errore durante il check-out');
    } finally {
      setLoading(false);
    }
  };

  if (!booking || !invoice) {
    return <div className="container loading">Caricamento...</div>;
  }

  return (
    <div className="container">
      <h1 style={{ marginBottom: '24px' }}>Check-out</h1>

      <div className="card">
        <h3 style={{ marginBottom: '16px' }}>Dettagli Soggiorno</h3>
        <p><strong>Check-in:</strong> {new Date(booking.checkInDate).toLocaleDateString('it-IT')}</p>
        <p><strong>Check-out:</strong> {new Date(booking.checkOutDate).toLocaleDateString('it-IT')}</p>
        <p><strong>Ospiti:</strong> {booking.numberOfGuests}</p>
      </div>

      <div className="card">
        <h3 style={{ marginBottom: '16px' }}>Riepilogo Spese</h3>

        <div style={{ marginBottom: '16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
            <span>Costo camera:</span>
            <span>€{invoice.roomCharges?.toFixed(2) || '0.00'}</span>
          </div>

          {invoice.chargeDetails && invoice.chargeDetails.length > 0 && (
            <div>
              <p style={{ fontWeight: 'bold', marginTop: '12px', marginBottom: '8px' }}>
                Costi aggiuntivi:
              </p>
              {invoice.chargeDetails.map((charge: any, idx: number) => (
                <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px', paddingLeft: '12px' }}>
                  <span style={{ fontSize: '14px' }}>{charge.description}</span>
                  <span style={{ fontSize: '14px' }}>€{parseFloat(charge.amount).toFixed(2)}</span>
                </div>
              ))}
            </div>
          )}

          {invoice.additionalCharges > 0 && (
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
              <span>Totale costi aggiuntivi:</span>
              <span>€{invoice.additionalCharges?.toFixed(2) || '0.00'}</span>
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
            <span>Tasse (10%):</span>
            <span>€{invoice.taxes?.toFixed(2) || '0.00'}</span>
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              marginTop: '16px',
              paddingTop: '16px',
              borderTop: '2px solid #333',
              fontSize: '20px',
              fontWeight: 'bold'
            }}
          >
            <span>Totale:</span>
            <span>€{invoice.totalAmount?.toFixed(2) || '0.00'}</span>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="card">
          <h3 style={{ marginBottom: '16px' }}>Metodo di Pagamento</h3>

          <div style={{ marginBottom: '12px' }}>
            <label style={{ display: 'flex', alignItems: 'center', marginBottom: '8px' }}>
              <input
                type="radio"
                name="paymentMethod"
                value="card"
                checked={paymentMethod === 'card'}
                onChange={(e) => setPaymentMethod(e.target.value)}
                style={{ marginRight: '8px' }}
              />
              Carta di credito/debito
            </label>

            <label style={{ display: 'flex', alignItems: 'center', marginBottom: '8px' }}>
              <input
                type="radio"
                name="paymentMethod"
                value="cash"
                checked={paymentMethod === 'cash'}
                onChange={(e) => setPaymentMethod(e.target.value)}
                style={{ marginRight: '8px' }}
              />
              Contanti
            </label>

            <label style={{ display: 'flex', alignItems: 'center' }}>
              <input
                type="radio"
                name="paymentMethod"
                value="bank_transfer"
                checked={paymentMethod === 'bank_transfer'}
                onChange={(e) => setPaymentMethod(e.target.value)}
                style={{ marginRight: '8px' }}
              />
              Bonifico bancario
            </label>
          </div>
        </div>

        {error && <div className="error">{error}</div>}
        {success && <div className="success">{success}</div>}

        <button
          type="submit"
          className="button"
          disabled={loading}
          style={{ width: '100%', padding: '16px', fontSize: '18px' }}
        >
          {loading ? 'Elaborazione...' : 'Completa Check-out e Paga'}
        </button>
      </form>

      <div style={{ marginTop: '16px', textAlign: 'center', color: '#666', fontSize: '14px' }}>
        <p>Grazie per aver scelto il nostro hotel!</p>
        <p>Speriamo di rivederti presto.</p>
      </div>
    </div>
  );
};

export default CheckOut;
