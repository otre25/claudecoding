// User roles
export enum UserRole {
  GUEST = 'guest',
  ADMIN = 'admin',
  STAFF = 'staff'
}

// Booking status
export enum BookingStatus {
  PENDING = 'pending',
  CONFIRMED = 'confirmed',
  CHECKED_IN = 'checked_in',
  CHECKED_OUT = 'checked_out',
  CANCELLED = 'cancelled'
}

// Payment status
export enum PaymentStatus {
  PENDING = 'pending',
  COMPLETED = 'completed',
  FAILED = 'failed',
  REFUNDED = 'refunded'
}

// Room status
export enum RoomStatus {
  AVAILABLE = 'available',
  OCCUPIED = 'occupied',
  MAINTENANCE = 'maintenance',
  CLEANING = 'cleaning'
}

// User interface
export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone: string;
  role: UserRole;
  createdAt: Date;
  updatedAt: Date;
}

// Room interface
export interface Room {
  id: string;
  roomNumber: string;
  type: string;
  floor: number;
  capacity: number;
  pricePerNight: number;
  status: RoomStatus;
  description?: string;
  amenities?: string[];
  createdAt: Date;
  updatedAt: Date;
}

// Booking interface
export interface Booking {
  id: string;
  userId: string;
  roomId: string;
  checkInDate: Date;
  checkOutDate: Date;
  status: BookingStatus;
  numberOfGuests: number;
  totalAmount: number;
  specialRequests?: string;
  accessCode?: string;
  qrCode?: string;
  createdAt: Date;
  updatedAt: Date;
}

// Document interface (for ID uploads)
export interface Document {
  id: string;
  bookingId: string;
  userId: string;
  type: 'id_card' | 'passport' | 'driving_license' | 'contract';
  filePath: string;
  fileName: string;
  uploadedAt: Date;
}

// Payment interface
export interface Payment {
  id: string;
  bookingId: string;
  amount: number;
  status: PaymentStatus;
  paymentMethod: string;
  transactionId?: string;
  createdAt: Date;
  updatedAt: Date;
}

// DTOs for API requests/responses
export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  user: Omit<User, 'password'>;
}

export interface RegisterRequest {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone: string;
}

export interface CheckInRequest {
  bookingId: string;
  documentFiles: File[];
  signatureData: string;
}

export interface CheckInResponse {
  booking: Booking;
  accessCode: string;
  qrCode: string;
}

export interface CheckOutRequest {
  bookingId: string;
}

export interface CheckOutResponse {
  booking: Booking;
  invoice: {
    totalAmount: number;
    roomCharges: number;
    additionalCharges: number;
    taxes: number;
  };
}

export interface CreateBookingRequest {
  roomId: string;
  checkInDate: string;
  checkOutDate: string;
  numberOfGuests: number;
  specialRequests?: string;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}
