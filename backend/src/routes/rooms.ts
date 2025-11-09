import { Router } from 'express';
import { RoomModel } from '../models/Room';
import { authenticate } from '../middleware/auth';
import { ApiResponse } from 'shared';

const router = Router();

// Get all rooms
router.get('/', async (req, res) => {
  try {
    const rooms = await RoomModel.findAll();

    res.json({
      success: true,
      data: rooms
    } as ApiResponse);
  } catch (error) {
    console.error('Get rooms error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch rooms'
    } as ApiResponse);
  }
});

// Get available rooms for specific dates
router.get('/available', async (req, res) => {
  try {
    const { checkIn, checkOut } = req.query;

    if (!checkIn || !checkOut) {
      return res.status(400).json({
        success: false,
        error: 'Check-in and check-out dates are required'
      } as ApiResponse);
    }

    const checkInDate = new Date(checkIn as string);
    const checkOutDate = new Date(checkOut as string);

    if (isNaN(checkInDate.getTime()) || isNaN(checkOutDate.getTime())) {
      return res.status(400).json({
        success: false,
        error: 'Invalid date format'
      } as ApiResponse);
    }

    const rooms = await RoomModel.findAvailable(checkInDate, checkOutDate);

    res.json({
      success: true,
      data: rooms
    } as ApiResponse);
  } catch (error) {
    console.error('Get available rooms error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch available rooms'
    } as ApiResponse);
  }
});

// Get room by ID
router.get('/:id', async (req, res) => {
  try {
    const room = await RoomModel.findById(req.params.id);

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
    console.error('Get room error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch room'
    } as ApiResponse);
  }
});

export default router;
