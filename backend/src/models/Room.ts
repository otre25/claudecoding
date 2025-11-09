import { query } from '../database/config';
import { Room, RoomStatus } from 'shared';

export class RoomModel {
  static async findAll(): Promise<Room[]> {
    const result = await query(
      'SELECT * FROM rooms ORDER BY room_number'
    );

    return result.rows.map(this.mapToRoom);
  }

  static async findById(id: string): Promise<Room | null> {
    const result = await query(
      'SELECT * FROM rooms WHERE id = $1',
      [id]
    );

    if (result.rows.length === 0) return null;

    return this.mapToRoom(result.rows[0]);
  }

  static async findAvailable(checkIn: Date, checkOut: Date): Promise<Room[]> {
    const result = await query(
      `SELECT r.* FROM rooms r
       WHERE r.status = 'available'
       AND r.id NOT IN (
         SELECT room_id FROM bookings
         WHERE status NOT IN ('cancelled', 'checked_out')
         AND (
           (check_in_date <= $1 AND check_out_date > $1)
           OR (check_in_date < $2 AND check_out_date >= $2)
           OR (check_in_date >= $1 AND check_out_date <= $2)
         )
       )
       ORDER BY price_per_night`,
      [checkIn, checkOut]
    );

    return result.rows.map(this.mapToRoom);
  }

  static async updateStatus(id: string, status: RoomStatus): Promise<Room | null> {
    const result = await query(
      `UPDATE rooms SET status = $1, updated_at = CURRENT_TIMESTAMP
       WHERE id = $2
       RETURNING *`,
      [status, id]
    );

    if (result.rows.length === 0) return null;

    return this.mapToRoom(result.rows[0]);
  }

  private static mapToRoom(row: any): Room {
    return {
      id: row.id,
      roomNumber: row.room_number,
      type: row.type,
      floor: row.floor,
      capacity: row.capacity,
      pricePerNight: parseFloat(row.price_per_night),
      status: row.status,
      description: row.description,
      amenities: row.amenities,
      createdAt: row.created_at,
      updatedAt: row.updated_at
    };
  }
}
