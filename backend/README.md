# Backend API

Backend API REST per l'applicazione Hotel Self Check-in.

## Struttura Directory

```
backend/
├── src/
│   ├── database/
│   │   ├── config.ts          # Configurazione PostgreSQL
│   │   ├── schema.sql         # Schema database
│   │   └── migrate.ts         # Script migrazione
│   ├── models/
│   │   ├── User.ts            # Model utenti
│   │   ├── Room.ts            # Model camere
│   │   ├── Booking.ts         # Model prenotazioni
│   │   ├── Document.ts        # Model documenti
│   │   └── Payment.ts         # Model pagamenti
│   ├── routes/
│   │   ├── auth.ts            # Routes autenticazione
│   │   ├── rooms.ts           # Routes camere
│   │   ├── bookings.ts        # Routes prenotazioni
│   │   ├── checkin.ts         # Routes check-in
│   │   ├── checkout.ts        # Routes check-out
│   │   └── admin.ts           # Routes admin
│   ├── middleware/
│   │   ├── auth.ts            # Middleware autenticazione
│   │   └── upload.ts          # Middleware upload file
│   ├── utils/
│   │   ├── jwt.ts             # Utilities JWT
│   │   └── accessCode.ts      # Generazione codici accesso
│   └── index.ts               # Entry point applicazione
├── .env.example               # Esempio configurazione
├── package.json
└── tsconfig.json
```

## Variabili d'Ambiente

Crea un file `.env` basato su `.env.example`:

```env
# Server
PORT=3001
NODE_ENV=development

# Database
DB_HOST=localhost
DB_PORT=5432
DB_NAME=hotel_checkin
DB_USER=postgres
DB_PASSWORD=your_password

# JWT
JWT_SECRET=your_secret_key
JWT_EXPIRES_IN=7d

# Upload
MAX_FILE_SIZE=5242880
UPLOAD_PATH=./uploads

# CORS
CORS_ORIGIN=http://localhost:3000
```

## Comandi

### Sviluppo
```bash
npm run dev
```

### Build
```bash
npm run build
```

### Produzione
```bash
npm run start
```

### Migrazione Database
```bash
npm run migrate
```

## API Documentation

### Authentication

#### POST /api/auth/register
Registrazione nuovo utente.

**Body:**
```json
{
  "email": "user@example.com",
  "password": "password123",
  "firstName": "Mario",
  "lastName": "Rossi",
  "phone": "+39 123 456 7890"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "token": "jwt_token",
    "user": { ... }
  }
}
```

#### POST /api/auth/login
Login utente.

**Body:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

### Rooms

#### GET /api/rooms
Lista tutte le camere.

#### GET /api/rooms/available?checkIn=2024-01-01&checkOut=2024-01-05
Camere disponibili per date specifiche.

#### GET /api/rooms/:id
Dettagli di una camera.

### Bookings (Richiede autenticazione)

#### POST /api/bookings
Crea una nuova prenotazione.

**Headers:**
```
Authorization: Bearer <token>
```

**Body:**
```json
{
  "roomId": "uuid",
  "checkInDate": "2024-01-01",
  "checkOutDate": "2024-01-05",
  "numberOfGuests": 2,
  "specialRequests": "Vista mare"
}
```

#### GET /api/bookings/my-bookings
Lista prenotazioni dell'utente autenticato.

#### GET /api/bookings/:id
Dettagli prenotazione.

#### PATCH /api/bookings/:id/cancel
Cancella una prenotazione.

### Check-in (Richiede autenticazione)

#### POST /api/checkin/:bookingId
Effettua il check-in.

**Headers:**
```
Authorization: Bearer <token>
Content-Type: multipart/form-data
```

**Body (FormData):**
- `documents`: File[] (documenti di identità)
- `signatureData`: string (firma digitale base64)

**Response:**
```json
{
  "success": true,
  "data": {
    "booking": { ... },
    "accessCode": "123456",
    "qrCode": "data:image/png;base64,..."
  },
  "message": "Check-in completed successfully"
}
```

#### GET /api/checkin/:bookingId/status
Stato del check-in.

### Check-out (Richiede autenticazione)

#### POST /api/checkout/:bookingId
Effettua il check-out.

**Headers:**
```
Authorization: Bearer <token>
```

**Body:**
```json
{
  "paymentMethod": "card"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "booking": { ... },
    "invoice": {
      "totalAmount": 500.00,
      "roomCharges": 400.00,
      "additionalCharges": 50.00,
      "taxes": 50.00
    }
  }
}
```

#### GET /api/checkout/:bookingId/invoice
Anteprima fattura.

### Admin (Richiede autenticazione admin)

#### GET /api/admin/dashboard
Statistiche dashboard.

**Response:**
```json
{
  "success": true,
  "data": {
    "current_guests": 15,
    "arrivals_today": 5,
    "departures_today": 3,
    "available_rooms": 10,
    "occupied_rooms": 15,
    "revenue_30_days": 15000.00
  }
}
```

#### GET /api/admin/bookings?status=checked_in&date=2024-01-01
Lista tutte le prenotazioni con filtri opzionali.

#### PATCH /api/admin/bookings/:id/status
Aggiorna stato prenotazione.

**Body:**
```json
{
  "status": "confirmed"
}
```

#### PATCH /api/admin/rooms/:id/status
Aggiorna stato camera.

**Body:**
```json
{
  "status": "available"
}
```

#### POST /api/admin/bookings/:id/charges
Aggiungi spesa aggiuntiva.

**Body:**
```json
{
  "description": "Minibar",
  "amount": 25.00
}
```

## Modelli Dati

### User
- id: UUID
- email: string
- password_hash: string
- first_name: string
- last_name: string
- phone: string
- role: 'guest' | 'admin' | 'staff'
- created_at: timestamp
- updated_at: timestamp

### Room
- id: UUID
- room_number: string
- type: string
- floor: integer
- capacity: integer
- price_per_night: decimal
- status: 'available' | 'occupied' | 'maintenance' | 'cleaning'
- description: text
- amenities: string[]
- created_at: timestamp
- updated_at: timestamp

### Booking
- id: UUID
- user_id: UUID
- room_id: UUID
- check_in_date: timestamp
- check_out_date: timestamp
- status: 'pending' | 'confirmed' | 'checked_in' | 'checked_out' | 'cancelled'
- number_of_guests: integer
- total_amount: decimal
- special_requests: text
- access_code: string
- qr_code: text
- created_at: timestamp
- updated_at: timestamp

## Error Handling

Tutti gli endpoint ritornano errori nel formato:

```json
{
  "success": false,
  "error": "Error message"
}
```

Status codes comuni:
- 400: Bad Request
- 401: Unauthorized
- 403: Forbidden
- 404: Not Found
- 409: Conflict
- 500: Internal Server Error
