import { Router } from 'express';
import { BookingModel } from '../models/Booking';
import { RoomModel } from '../models/Room';
import { PaymentModel } from '../models/Payment';
import { authenticate, AuthRequest } from '../middleware/auth';
import { query } from '../database/config';
import { ApiResponse, BookingStatus, RoomStatus } from 'shared';

const router = Router();

router.use(authenticate);

// Perform check-out
router.post('/:bookingId', async (req: AuthRequest, res) => {
  try {
    const { bookingId } = req.params;
    const { paymentMethod = 'card' } = req.body;

    // Get booking
    const booking = await BookingModel.findById(bookingId);

    if (!booking) {
      return res.status(404).json({
        success: false,
        error: 'Booking not found'
      } as ApiResponse);
    }

    // Verify user owns the booking
    if (booking.userId !== req.user!.userId && req.user!.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: 'Access denied'
      } as ApiResponse);
    }

    // Check if booking is checked in
    if (booking.status !== BookingStatus.CHECKED_IN) {
      return res.status(400).json({
        success: false,
        error: 'Booking must be checked in before check-out'
      } as ApiResponse);
    }

    // Calculate additional charges
    const additionalChargesResult = await query(
      'SELECT COALESCE(SUM(amount), 0) as total FROM additional_charges WHERE booking_id = $1',
      [bookingId]
    );
    const additionalCharges = parseFloat(additionalChargesResult.rows[0].total);

    // Calculate invoice
    const roomCharges = booking.totalAmount;
    const taxes = (roomCharges + additionalCharges) * 0.1; // 10% tax
    const totalAmount = roomCharges + additionalCharges + taxes;

    // Create payment record
    await PaymentModel.create(
      bookingId,
      totalAmount,
      paymentMethod,
      'TXN-' + Date.now() // Mock transaction ID
    );

    // Update booking status to checked out
    await BookingModel.updateStatus(bookingId, BookingStatus.CHECKED_OUT);

    // Update room status to cleaning
    await RoomModel.updateStatus(booking.roomId, RoomStatus.CLEANING);

    // Get final booking
    const finalBooking = await BookingModel.findById(bookingId);

    res.json({
      success: true,
      data: {
        booking: finalBooking,
        invoice: {
          totalAmount,
          roomCharges,
          additionalCharges,
          taxes
        }
      },
      message: 'Check-out completed successfully'
    } as ApiResponse);
  } catch (error) {
    console.error('Check-out error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to complete check-out'
    } as ApiResponse);
  }
});

// Get check-out invoice preview
router.get('/:bookingId/invoice', async (req: AuthRequest, res) => {
  try {
    const { bookingId } = req.params;

    const booking = await BookingModel.findById(bookingId);

    if (!booking) {
      return res.status(404).json({
        success: false,
        error: 'Booking not found'
      } as ApiResponse);
    }

    // Verify user owns the booking
    if (booking.userId !== req.user!.userId && req.user!.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: 'Access denied'
      } as ApiResponse);
    }

    // Calculate additional charges
    const additionalChargesResult = await query(
      'SELECT * FROM additional_charges WHERE booking_id = $1',
      [bookingId]
    );
    const charges = additionalChargesResult.rows;
    const additionalChargesTotal = charges.reduce((sum, charge) => sum + parseFloat(charge.amount), 0);

    // Calculate invoice
    const roomCharges = booking.totalAmount;
    const taxes = (roomCharges + additionalChargesTotal) * 0.1;
    const totalAmount = roomCharges + additionalChargesTotal + taxes;

    res.json({
      success: true,
      data: {
        booking,
        invoice: {
          totalAmount,
          roomCharges,
          additionalCharges: additionalChargesTotal,
          taxes,
          chargeDetails: charges
        }
      }
    } as ApiResponse);
  } catch (error) {
    console.error('Get invoice error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch invoice'
    } as ApiResponse);
  }
});

export default router;
