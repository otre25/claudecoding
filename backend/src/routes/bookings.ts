import { Router } from 'express';
import { body, validationResult } from 'express-validator';
import { BookingModel } from '../models/Booking';
import { RoomModel } from '../models/Room';
import { authenticate, AuthRequest } from '../middleware/auth';
import { CreateBookingRequest, ApiResponse, BookingStatus } from 'shared';

const router = Router();

// All booking routes require authentication
router.use(authenticate);

// Create booking
router.post(
  '/',
  [
    body('roomId').notEmpty(),
    body('checkInDate').isISO8601(),
    body('checkOutDate').isISO8601(),
    body('numberOfGuests').isInt({ min: 1 })
  ],
  async (req: AuthRequest, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          error: 'Validation failed',
          data: errors.array()
        } as ApiResponse);
      }

      const { roomId, checkInDate, checkOutDate, numberOfGuests, specialRequests }: CreateBookingRequest = req.body;

      // Validate dates
      const checkIn = new Date(checkInDate);
      const checkOut = new Date(checkOutDate);

      if (checkIn >= checkOut) {
        return res.status(400).json({
          success: false,
          error: 'Check-out date must be after check-in date'
        } as ApiResponse);
      }

      if (checkIn < new Date()) {
        return res.status(400).json({
          success: false,
          error: 'Check-in date cannot be in the past'
        } as ApiResponse);
      }

      // Get room
      const room = await RoomModel.findById(roomId);
      if (!room) {
        return res.status(404).json({
          success: false,
          error: 'Room not found'
        } as ApiResponse);
      }

      // Check if room has capacity
      if (numberOfGuests > room.capacity) {
        return res.status(400).json({
          success: false,
          error: `Room capacity is ${room.capacity} guests`
        } as ApiResponse);
      }

      // Check room availability
      const availableRooms = await RoomModel.findAvailable(checkIn, checkOut);
      const isAvailable = availableRooms.some(r => r.id === roomId);

      if (!isAvailable) {
        return res.status(409).json({
          success: false,
          error: 'Room is not available for selected dates'
        } as ApiResponse);
      }

      // Calculate total amount
      const nights = Math.ceil((checkOut.getTime() - checkIn.getTime()) / (1000 * 60 * 60 * 24));
      const totalAmount = nights * room.pricePerNight;

      // Create booking
      const booking = await BookingModel.create(
        req.user!.userId,
        roomId,
        checkIn,
        checkOut,
        numberOfGuests,
        totalAmount,
        specialRequests
      );

      res.status(201).json({
        success: true,
        data: booking
      } as ApiResponse);
    } catch (error) {
      console.error('Create booking error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to create booking'
      } as ApiResponse);
    }
  }
);

// Get user's bookings
router.get('/my-bookings', async (req: AuthRequest, res) => {
  try {
    const bookings = await BookingModel.findByUserId(req.user!.userId);

    res.json({
      success: true,
      data: bookings
    } as ApiResponse);
  } catch (error) {
    console.error('Get bookings error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch bookings'
    } as ApiResponse);
  }
});

// Get booking by ID
router.get('/:id', async (req: AuthRequest, res) => {
  try {
    const booking = await BookingModel.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        error: 'Booking not found'
      } as ApiResponse);
    }

    // Check if user owns the booking
    if (booking.userId !== req.user!.userId && req.user!.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: 'Access denied'
      } as ApiResponse);
    }

    res.json({
      success: true,
      data: booking
    } as ApiResponse);
  } catch (error) {
    console.error('Get booking error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch booking'
    } as ApiResponse);
  }
});

// Cancel booking
router.patch('/:id/cancel', async (req: AuthRequest, res) => {
  try {
    const booking = await BookingModel.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        error: 'Booking not found'
      } as ApiResponse);
    }

    // Check if user owns the booking
    if (booking.userId !== req.user!.userId && req.user!.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: 'Access denied'
      } as ApiResponse);
    }

    // Check if booking can be cancelled
    if (booking.status === BookingStatus.CHECKED_IN || booking.status === BookingStatus.CHECKED_OUT) {
      return res.status(400).json({
        success: false,
        error: 'Cannot cancel a checked-in or checked-out booking'
      } as ApiResponse);
    }

    const updatedBooking = await BookingModel.updateStatus(req.params.id, BookingStatus.CANCELLED);

    res.json({
      success: true,
      data: updatedBooking
    } as ApiResponse);
  } catch (error) {
    console.error('Cancel booking error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to cancel booking'
    } as ApiResponse);
  }
});

export default router;
