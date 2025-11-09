import { Router } from 'express';
import { BookingModel } from '../models/Booking';
import { RoomModel } from '../models/Room';
import { UserModel } from '../models/User';
import { authenticate, authorize, AuthRequest } from '../middleware/auth';
import { query } from '../database/config';
import { ApiResponse, UserRole, RoomStatus, BookingStatus } from 'shared';

const router = Router();

// All admin routes require admin authentication
router.use(authenticate);
router.use(authorize(UserRole.ADMIN, UserRole.STAFF));

// Dashboard statistics
router.get('/dashboard', async (req: AuthRequest, res) => {
  try {
    // Get statistics
    const stats = await query(`
      SELECT
        (SELECT COUNT(*) FROM bookings WHERE status = 'checked_in') as current_guests,
        (SELECT COUNT(*) FROM bookings WHERE check_in_date::date = CURRENT_DATE) as arrivals_today,
        (SELECT COUNT(*) FROM bookings WHERE check_out_date::date = CURRENT_DATE) as departures_today,
        (SELECT COUNT(*) FROM rooms WHERE status = 'available') as available_rooms,
        (SELECT COUNT(*) FROM rooms WHERE status = 'occupied') as occupied_rooms,
        (SELECT COALESCE(SUM(total_amount), 0) FROM bookings WHERE created_at >= CURRENT_DATE - INTERVAL '30 days') as revenue_30_days
    `);

    res.json({
      success: true,
      data: stats.rows[0]
    } as ApiResponse);
  } catch (error) {
    console.error('Get dashboard error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch dashboard data'
    } as ApiResponse);
  }
});

// Get all bookings (with filters)
router.get('/bookings', async (req: AuthRequest, res) => {
  try {
    const { status, date } = req.query;

    let queryText = `
      SELECT b.*, u.first_name, u.last_name, u.email, r.room_number, r.type as room_type
      FROM bookings b
      JOIN users u ON b.user_id = u.id
      JOIN rooms r ON b.room_id = r.id
      WHERE 1=1
    `;
    const params: any[] = [];

    if (status) {
      params.push(status);
      queryText += ` AND b.status = $${params.length}`;
    }

    if (date) {
      params.push(date);
      queryText += ` AND b.check_in_date::date = $${params.length}::date`;
    }

    queryText += ' ORDER BY b.created_at DESC';

    const result = await query(queryText, params);

    res.json({
      success: true,
      data: result.rows
    } as ApiResponse);
  } catch (error) {
    console.error('Get all bookings error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch bookings'
    } as ApiResponse);
  }
});

// Update booking status
router.patch('/bookings/:id/status', async (req: AuthRequest, res) => {
  try {
    const { status } = req.body;

    if (!Object.values(BookingStatus).includes(status)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid status'
      } as ApiResponse);
    }

    const booking = await BookingModel.updateStatus(req.params.id, status);

    if (!booking) {
      return res.status(404).json({
        success: false,
        error: 'Booking not found'
      } as ApiResponse);
    }

    res.json({
      success: true,
      data: booking
    } as ApiResponse);
  } catch (error) {
    console.error('Update booking status error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update booking status'
    } as ApiResponse);
  }
});

// Update room status
router.patch('/rooms/:id/status', async (req: AuthRequest, res) => {
  try {
    const { status } = req.body;

    if (!Object.values(RoomStatus).includes(status)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid status'
      } as ApiResponse);
    }

    const room = await RoomModel.updateStatus(req.params.id, status);

    if (!room) {
      return res.status(404).json({
        success: false,
        error: 'Room not found'
      } as ApiResponse);
    }

    res.json({
      success: true,
      data: room
    } as ApiResponse);
  } catch (error) {
    console.error('Update room status error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update room status'
    } as ApiResponse);
  }
});

// Add additional charge to booking
router.post('/bookings/:id/charges', async (req: AuthRequest, res) => {
  try {
    const { description, amount } = req.body;

    if (!description || !amount || amount <= 0) {
      return res.status(400).json({
        success: false,
        error: 'Description and positive amount are required'
      } as ApiResponse);
    }

    const result = await query(
      'INSERT INTO additional_charges (booking_id, description, amount) VALUES ($1, $2, $3) RETURNING *',
      [req.params.id, description, amount]
    );

    res.json({
      success: true,
      data: result.rows[0]
    } as ApiResponse);
  } catch (error) {
    console.error('Add charge error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to add charge'
    } as ApiResponse);
  }
});

// Get upcoming check-ins
router.get('/check-ins/upcoming', async (req: AuthRequest, res) => {
  try {
    const bookings = await BookingModel.findUpcomingCheckIns();

    res.json({
      success: true,
      data: bookings
    } as ApiResponse);
  } catch (error) {
    console.error('Get upcoming check-ins error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch upcoming check-ins'
    } as ApiResponse);
  }
});

export default router;
