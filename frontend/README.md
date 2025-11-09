# Frontend

Frontend React per l'applicazione Hotel Self Check-in.

## Struttura Directory

```
frontend/
├── src/
│   ├── components/
│   │   ├── Navigation.tsx     # Barra di navigazione
│   │   └── PrivateRoute.tsx   # Route protette
│   ├── context/
│   │   └── AuthContext.tsx    # Context autenticazione
│   ├── pages/
│   │   ├── Home.tsx           # Homepage
│   │   ├── Login.tsx          # Login
│   │   ├── Register.tsx       # Registrazione
│   │   ├── Rooms.tsx          # Lista camere
│   │   ├── Bookings.tsx       # Le mie prenotazioni
│   │   ├── CheckIn.tsx        # Pagina check-in
│   │   ├── CheckOut.tsx       # Pagina check-out
│   │   └── AdminDashboard.tsx # Dashboard admin
│   ├── services/
│   │   └── api.ts             # API service layer
│   ├── App.tsx                # App principale + routing
│   ├── main.tsx               # Entry point
│   └── index.css              # Stili globali
├── index.html
├── vite.config.ts
├── package.json
└── tsconfig.json
```

## Comandi

### Sviluppo
```bash
npm run dev
```

Server disponibile su: http://localhost:3000

### Build
```bash
npm run build
```

### Preview Build
```bash
npm run preview
```

## Variabili d'Ambiente

Crea un file `.env.local` per configurazioni custom:

```env
VITE_API_URL=http://localhost:3001/api
```

Se non specificato, il proxy Vite inoltrerà le richieste `/api` al backend.

## Pagine

### Public Pages

#### Home (/)
- Presentazione dell'applicazione
- Link a camere e registrazione
- Caratteristiche principali

#### Login (/login)
- Form di login
- Link a registrazione
- Credenziali admin di test

#### Register (/register)
- Form di registrazione
- Validazione campi
- Link a login

#### Rooms (/rooms)
- Lista camere disponibili
- Filtro per date e numero ospiti
- Prenotazione diretta

### Protected Pages (Richiede autenticazione)

#### Bookings (/bookings)
- Lista prenotazioni utente
- Stati delle prenotazioni
- Azioni: check-in, check-out, cancella
- Visualizzazione codice accesso e QR code

#### Check-in (/checkin/:bookingId)
- Upload documenti identità
- Firma digitale contratto
- Completamento check-in
- Generazione codice accesso

#### Check-out (/checkout/:bookingId)
- Riepilogo spese
- Dettaglio addebiti
- Selezione metodo pagamento
- Completamento check-out

### Admin Pages (Richiede ruolo admin)

#### Admin Dashboard (/admin)
- Statistiche in tempo reale
- Lista prenotazioni con filtri
- Gestione stati prenotazioni
- Aggiunta spese aggiuntive

## Context API

### AuthContext
Gestisce lo stato dell'autenticazione:

```typescript
interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (data: LoginRequest) => Promise<void>;
  register: (data: RegisterRequest) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
  isAdmin: boolean;
}
```

Uso:
```typescript
import { useAuth } from '../context/AuthContext';

const MyComponent = () => {
  const { user, isAuthenticated, logout } = useAuth();

  // ...
};
```

## API Service

Il layer di servizio (`services/api.ts`) fornisce metodi per interagire con il backend:

### Auth
```typescript
authApi.login(data)
authApi.register(data)
```

### Rooms
```typescript
roomsApi.getAll()
roomsApi.getAvailable(checkIn, checkOut)
roomsApi.getById(id)
```

### Bookings
```typescript
bookingsApi.create(data)
bookingsApi.getMyBookings()
bookingsApi.getById(id)
bookingsApi.cancel(id)
```

### Check-in/Check-out
```typescript
checkinApi.performCheckIn(bookingId, formData)
checkinApi.getStatus(bookingId)

checkoutApi.performCheckOut(bookingId, paymentMethod)
checkoutApi.getInvoice(bookingId)
```

### Admin
```typescript
adminApi.getDashboard()
adminApi.getAllBookings(status?, date?)
adminApi.updateBookingStatus(id, status)
adminApi.updateRoomStatus(id, status)
adminApi.addCharge(bookingId, description, amount)
```

## Routing

L'app usa React Router v6:

```typescript
<Routes>
  <Route path="/" element={<Home />} />
  <Route path="/login" element={<Login />} />
  <Route path="/register" element={<Register />} />
  <Route path="/rooms" element={<Rooms />} />

  {/* Protected */}
  <Route path="/bookings" element={
    <PrivateRoute><Bookings /></PrivateRoute>
  } />

  {/* Admin */}
  <Route path="/admin" element={
    <PrivateRoute requireAdmin><AdminDashboard /></PrivateRoute>
  } />
</Routes>
```

## Styling

L'applicazione usa CSS vanilla con classi utility definite in `index.css`:

### Classi Principali
- `.container`: Container principale
- `.card`: Card component
- `.button`: Pulsanti
- `.input`: Input fields
- `.grid`: Layout a griglia
- `.status-badge`: Badge per stati

### Varianti
- `.button-secondary`: Pulsante secondario
- `.button-danger`: Pulsante di pericolo
- `.status-available`: Badge disponibile
- `.status-occupied`: Badge occupato
- etc.

## Features UI

### Firma Digitale (Check-in)
Canvas HTML5 per firma touch/mouse:
```typescript
const canvasRef = useRef<HTMLCanvasElement>(null);
// Drawing logic...
const signature = canvas.toDataURL(); // Base64
```

### Upload File (Check-in)
Upload multiplo documenti:
```typescript
<input type="file" accept="image/*,application/pdf" multiple />
```

### QR Code Display (Bookings)
Visualizzazione QR code generato dal backend:
```typescript
<img src={booking.qrCode} alt="QR Code" />
```

## Build & Deploy

### Build per produzione
```bash
npm run build
```

I file compilati saranno in `dist/`.

### Deploy su Vercel/Netlify
1. Connetti il repository
2. Set build command: `npm run build`
3. Set output directory: `dist`
4. Aggiungi variabile d'ambiente: `VITE_API_URL`

### Deploy su server static
```bash
npm run build
# Copia il contenuto di dist/ sul server
```

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Accessibilità

- Form con label appropriate
- Navigazione da tastiera
- Contrasto colori
- Feedback errori chiari

## Performance

- Code splitting automatico con Vite
- Lazy loading routes
- Ottimizzazione bundle
- Asset optimization
