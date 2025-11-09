import { Router } from 'express';
import { BookingModel } from '../models/Booking';
import { DocumentModel } from '../models/Document';
import { RoomModel } from '../models/Room';
import { authenticate, AuthRequest } from '../middleware/auth';
import { upload } from '../middleware/upload';
import { generateAccessCode, generateQRCode } from '../utils/accessCode';
import { ApiResponse, BookingStatus, RoomStatus } from 'shared';

const router = Router();

router.use(authenticate);

// Perform check-in
router.post(
  '/:bookingId',
  upload.array('documents', 5), // Allow up to 5 document uploads
  async (req: AuthRequest, res) => {
    try {
      const { bookingId } = req.params;
      const { signatureData } = req.body;
      const files = req.files as Express.Multer.File[];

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

      // Check if booking is confirmed
      if (booking.status !== BookingStatus.CONFIRMED && booking.status !== BookingStatus.PENDING) {
        return res.status(400).json({
          success: false,
          error: 'Booking must be confirmed before check-in'
        } as ApiResponse);
      }

      // Check if already checked in
      if (booking.status === BookingStatus.CHECKED_IN) {
        return res.status(400).json({
          success: false,
          error: 'Already checked in'
        } as ApiResponse);
      }

      // Verify check-in date
      const now = new Date();
      const checkInDate = new Date(booking.checkInDate);
      const oneDayBefore = new Date(checkInDate.getTime() - 24 * 60 * 60 * 1000);

      if (now < oneDayBefore) {
        return res.status(400).json({
          success: false,
          error: 'Check-in is only available 24 hours before the reservation'
        } as ApiResponse);
      }

      // Save uploaded documents
      if (files && files.length > 0) {
        for (const file of files) {
          await DocumentModel.create(
            bookingId,
            req.user!.userId,
            'id_card', // You can make this dynamic based on file type
            file.path,
            file.originalname
          );
        }
      }

      // Save signature if provided
      if (signatureData) {
        // In a real app, you'd save this as an image file
        // For now, we'll create a document record
        await DocumentModel.create(
          bookingId,
          req.user!.userId,
          'contract',
          'signature-' + Date.now() + '.png',
          'signature.png'
        );
      }

      // Generate access code and QR code
      const accessCode = generateAccessCode();
      const qrCodeData = JSON.stringify({
        bookingId: booking.id,
        accessCode: accessCode,
        roomId: booking.roomId,
        userId: booking.userId
      });
      const qrCode = await generateQRCode(qrCodeData);

      // Update booking with access code
      const updatedBooking = await BookingModel.updateAccessCode(bookingId, accessCode, qrCode);

      // Update booking status to checked in
      await BookingModel.updateStatus(bookingId, BookingStatus.CHECKED_IN);

      // Update room status to occupied
      await RoomModel.updateStatus(booking.roomId, RoomStatus.OCCUPIED);

      res.json({
        success: true,
        data: {
          booking: updatedBooking,
          accessCode,
          qrCode
        },
        message: 'Check-in completed successfully'
      } as ApiResponse);
    } catch (error) {
      console.error('Check-in error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to complete check-in'
      } as ApiResponse);
    }
  }
);

// Get check-in status
router.get('/:bookingId/status', async (req: AuthRequest, res) => {
  try {
    const booking = await BookingModel.findById(req.params.bookingId);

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

    const documents = await DocumentModel.findByBookingId(req.params.bookingId);

    res.json({
      success: true,
      data: {
        booking,
        documents,
        canCheckIn: booking.status === BookingStatus.CONFIRMED || booking.status === BookingStatus.PENDING
      }
    } as ApiResponse);
  } catch (error) {
    console.error('Get check-in status error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch check-in status'
    } as ApiResponse);
  }
});

export default router;
