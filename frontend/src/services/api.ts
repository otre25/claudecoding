import axios from 'axios';
import {
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  CreateBookingRequest,
  ApiResponse,
  User,
  Room,
  Booking
} from 'shared';

const API_URL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth API
export const authApi = {
  login: (data: LoginRequest) =>
    api.post<ApiResponse<LoginResponse>>('/auth/login', data),

  register: (data: RegisterRequest) =>
    api.post<ApiResponse<LoginResponse>>('/auth/register', data)
};

// Rooms API
export const roomsApi = {
  getAll: () =>
    api.get<ApiResponse<Room[]>>('/rooms'),

  getAvailable: (checkIn: string, checkOut: string) =>
    api.get<ApiResponse<Room[]>>(`/rooms/available?checkIn=${checkIn}&checkOut=${checkOut}`),

  getById: (id: string) =>
    api.get<ApiResponse<Room>>(`/rooms/${id}`)
};

// Bookings API
export const bookingsApi = {
  create: (data: CreateBookingRequest) =>
    api.post<ApiResponse<Booking>>('/bookings', data),

  getMyBookings: () =>
    api.get<ApiResponse<Booking[]>>('/bookings/my-bookings'),

  getById: (id: string) =>
    api.get<ApiResponse<Booking>>(`/bookings/${id}`),

  cancel: (id: string) =>
    api.patch<ApiResponse<Booking>>(`/bookings/${id}/cancel`)
};

// Check-in API
export const checkinApi = {
  performCheckIn: (bookingId: string, formData: FormData) =>
    api.post<ApiResponse>(`/checkin/${bookingId}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    }),

  getStatus: (bookingId: string) =>
    api.get<ApiResponse>(`/checkin/${bookingId}/status`)
};

// Check-out API
export const checkoutApi = {
  performCheckOut: (bookingId: string, paymentMethod: string) =>
    api.post<ApiResponse>(`/checkout/${bookingId}`, { paymentMethod }),

  getInvoice: (bookingId: string) =>
    api.get<ApiResponse>(`/checkout/${bookingId}/invoice`)
};

// Admin API
export const adminApi = {
  getDashboard: () =>
    api.get<ApiResponse>('/admin/dashboard'),

  getAllBookings: (status?: string, date?: string) =>
    api.get<ApiResponse>('/admin/bookings', { params: { status, date } }),

  updateBookingStatus: (id: string, status: string) =>
    api.patch<ApiResponse>(`/admin/bookings/${id}/status`, { status }),

  updateRoomStatus: (id: string, status: string) =>
    api.patch<ApiResponse>(`/admin/rooms/${id}/status`, { status }),

  addCharge: (bookingId: string, description: string, amount: number) =>
    api.post<ApiResponse>(`/admin/bookings/${bookingId}/charges`, { description, amount }),

  getUpcomingCheckIns: () =>
    api.get<ApiResponse>('/admin/check-ins/upcoming')
};

export default api;
