# Hotel Self Check-in/Check-out App

Un'applicazione moderna per il self check-in e check-out degli ospiti di hotel, sviluppata con React, TypeScript, Node.js, Express e PostgreSQL.

## Caratteristiche Principali

### Per gli Ospiti
- **Registrazione e Login**: Sistema di autenticazione sicuro con JWT
- **Ricerca e Prenotazione**: Cerca camere disponibili per date specifiche e prenota online
- **Self Check-in**:
  - Upload documenti di identità
  - Firma digitale del contratto
  - Generazione automatica di codice di accesso e QR code
- **Self Check-out**:
  - Visualizzazione riepilogo spese
  - Pagamento online
  - Checkout automatico

### Per l'Hotel (Admin)
- **Dashboard**: Statistiche in tempo reale su occupazione, arrivi, partenze e ricavi
- **Gestione Prenotazioni**: Visualizza e modifica lo stato delle prenotazioni
- **Gestione Camere**: Aggiorna lo stato delle camere
- **Spese Aggiuntive**: Aggiungi costi extra alle prenotazioni (minibar, servizi, ecc.)

## Architettura

### Monorepo Structure
```
hotel-self-checkin/
├── backend/          # API REST con Express + TypeScript
├── frontend/         # React + TypeScript
├── shared/           # Tipi condivisi tra frontend e backend
└── package.json      # Root workspace configuration
```

## Tecnologie Utilizzate

### Backend
- **Node.js** + **Express**: Framework web server
- **TypeScript**: Type safety
- **PostgreSQL**: Database relazionale
- **JWT**: Autenticazione
- **Bcrypt**: Hashing password
- **Multer**: Upload file
- **QRCode**: Generazione QR code

### Frontend
- **React 18**: UI library
- **TypeScript**: Type safety
- **Vite**: Build tool
- **React Router**: Routing
- **Axios**: HTTP client

## Requisiti

- **Node.js**: >= 18.0.0
- **PostgreSQL**: >= 13
- **npm** o **yarn**

## Installazione

### 1. Clone del Repository
```bash
git clone <repository-url>
cd hotel-self-checkin
```

### 2. Installazione Dipendenze
```bash
npm install
```

Questo comando installerà le dipendenze per tutti i workspace (root, backend, frontend, shared).

### 3. Configurazione Database

Crea un database PostgreSQL:
```bash
createdb hotel_checkin
```

### 4. Configurazione Backend

Copia il file `.env.example` e configuralo:
```bash
cd backend
cp .env.example .env
```

Modifica il file `.env` con le tue credenziali:
```env
PORT=3001
NODE_ENV=development

DB_HOST=localhost
DB_PORT=5432
DB_NAME=hotel_checkin
DB_USER=postgres
DB_PASSWORD=your_password

JWT_SECRET=your_super_secret_jwt_key_change_in_production
JWT_EXPIRES_IN=7d

MAX_FILE_SIZE=5242880
UPLOAD_PATH=./uploads

CORS_ORIGIN=http://localhost:3000
```

### 5. Migrazione Database

Esegui le migrazioni per creare le tabelle:
```bash
npm run migrate --workspace=backend
```

Questo comando:
- Crea tutte le tabelle necessarie
- Inserisce un utente admin di default (email: `admin@hotel.com`, password: `admin123`)
- Inserisce alcune camere di esempio

## Avvio dell'Applicazione

### Sviluppo (Frontend + Backend insieme)
```bash
npm run dev
```

Questo comando avvia simultaneamente:
- Backend: http://localhost:3001
- Frontend: http://localhost:3000

### Avvio Separato

**Backend:**
```bash
npm run dev --workspace=backend
```

**Frontend:**
```bash
npm run dev --workspace=frontend
```

## Build per Produzione

### Build Completo
```bash
npm run build
```

Questo comando compila:
1. Shared types
2. Backend
3. Frontend

### Avvio Produzione

**Backend:**
```bash
npm run start --workspace=backend
```

**Frontend:**
```bash
npm run preview --workspace=frontend
```

## Credenziali di Test

### Utente Admin
- **Email**: admin@hotel.com
- **Password**: admin123

### Utente Guest
Crea un nuovo account dalla pagina di registrazione.

## Struttura del Database

### Tabelle Principali

- **users**: Utenti (ospiti, admin, staff)
- **rooms**: Camere dell'hotel
- **bookings**: Prenotazioni
- **documents**: Documenti caricati
- **payments**: Pagamenti
- **additional_charges**: Spese aggiuntive

## API Endpoints

### Auth
- `POST /api/auth/register` - Registrazione
- `POST /api/auth/login` - Login

### Rooms
- `GET /api/rooms` - Lista camere
- `GET /api/rooms/available` - Camere disponibili per date
- `GET /api/rooms/:id` - Dettagli camera

### Bookings
- `POST /api/bookings` - Crea prenotazione
- `GET /api/bookings/my-bookings` - Le mie prenotazioni
- `GET /api/bookings/:id` - Dettagli prenotazione
- `PATCH /api/bookings/:id/cancel` - Cancella prenotazione

### Check-in
- `POST /api/checkin/:bookingId` - Effettua check-in
- `GET /api/checkin/:bookingId/status` - Stato check-in

### Check-out
- `POST /api/checkout/:bookingId` - Effettua check-out
- `GET /api/checkout/:bookingId/invoice` - Visualizza fattura

### Admin
- `GET /api/admin/dashboard` - Statistiche dashboard
- `GET /api/admin/bookings` - Tutte le prenotazioni
- `PATCH /api/admin/bookings/:id/status` - Aggiorna stato prenotazione
- `PATCH /api/admin/rooms/:id/status` - Aggiorna stato camera
- `POST /api/admin/bookings/:id/charges` - Aggiungi spesa

## Sicurezza

- Password hashate con bcrypt
- Autenticazione JWT
- Protezione CORS
- Validazione input con express-validator
- Helmet per sicurezza headers HTTP
- Limitazione dimensione file upload

## Sviluppi Futuri

- [ ] Integrazione gateway di pagamento reale (Stripe, PayPal)
- [ ] Notifiche email per conferme e promemoria
- [ ] SMS con codice di accesso
- [ ] App mobile (React Native)
- [ ] Integrazione con sistemi di gestione alberghiera (PMS)
- [ ] Multi-lingua
- [ ] Sistema di recensioni
- [ ] Programma fedeltà

## Supporto

Per problemi o domande, apri una issue su GitHub.

## Licenza

MIT License
