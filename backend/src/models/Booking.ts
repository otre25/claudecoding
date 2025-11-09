import { query } from '../database/config';
import { Booking, BookingStatus } from 'shared';

export class BookingModel {
  static async create(
    userId: string,
    roomId: string,
    checkInDate: Date,
    checkOutDate: Date,
    numberOfGuests: number,
    totalAmount: number,
    specialRequests?: string
  ): Promise<Booking> {
    const result = await query(
      `INSERT INTO bookings (user_id, room_id, check_in_date, check_out_date, number_of_guests, total_amount, special_requests, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, 'pending')
       RETURNING *`,
      [userId, roomId, checkInDate, checkOutDate, numberOfGuests, totalAmount, specialRequests]
    );

    return this.mapToBooking(result.rows[0]);
  }

  static async findById(id: string): Promise<Booking | null> {
    const result = await query(
      'SELECT * FROM bookings WHERE id = $1',
      [id]
    );

    if (result.rows.length === 0) return null;

    return this.mapToBooking(result.rows[0]);
  }

  static async findByUserId(userId: string): Promise<Booking[]> {
    const result = await query(
      'SELECT * FROM bookings WHERE user_id = $1 ORDER BY created_at DESC',
      [userId]
    );

    return result.rows.map(this.mapToBooking);
  }

  static async findAll(): Promise<Booking[]> {
    const result = await query(
      'SELECT * FROM bookings ORDER BY created_at DESC'
    );

    return result.rows.map(this.mapToBooking);
  }

  static async updateStatus(id: string, status: BookingStatus): Promise<Booking | null> {
    const result = await query(
      `UPDATE bookings SET status = $1, updated_at = CURRENT_TIMESTAMP
       WHERE id = $2
       RETURNING *`,
      [status, id]
    );

    if (result.rows.length === 0) return null;

    return this.mapToBooking(result.rows[0]);
  }

  static async updateAccessCode(id: string, accessCode: string, qrCode: string): Promise<Booking | null> {
    const result = await query(
      `UPDATE bookings SET access_code = $1, qr_code = $2, updated_at = CURRENT_TIMESTAMP
       WHERE id = $3
       RETURNING *`,
      [accessCode, qrCode, id]
    );

    if (result.rows.length === 0) return null;

    return this.mapToBooking(result.rows[0]);
  }

  static async findUpcomingCheckIns(): Promise<Booking[]> {
    const result = await query(
      `SELECT * FROM bookings
       WHERE status = 'confirmed'
       AND check_in_date <= CURRENT_TIMESTAMP + INTERVAL '24 hours'
       AND check_in_date >= CURRENT_TIMESTAMP
       ORDER BY check_in_date`
    );

    return result.rows.map(this.mapToBooking);
  }

  private static mapToBooking(row: any): Booking {
    return {
      id: row.id,
      userId: row.user_id,
      roomId: row.room_id,
      checkInDate: row.check_in_date,
      checkOutDate: row.check_out_date,
      status: row.status,
      numberOfGuests: row.number_of_guests,
      totalAmount: parseFloat(row.total_amount),
      specialRequests: row.special_requests,
      accessCode: row.access_code,
      qrCode: row.qr_code,
      createdAt: row.created_at,
      updatedAt: row.updated_at
    };
  }
}
