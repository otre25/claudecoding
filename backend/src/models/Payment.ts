import { query } from '../database/config';
import { Payment, PaymentStatus } from 'shared';

export class PaymentModel {
  static async create(
    bookingId: string,
    amount: number,
    paymentMethod: string,
    transactionId?: string
  ): Promise<Payment> {
    const result = await query(
      `INSERT INTO payments (booking_id, amount, payment_method, transaction_id, status)
       VALUES ($1, $2, $3, $4, 'completed')
       RETURNING *`,
      [bookingId, amount, paymentMethod, transactionId]
    );

    return this.mapToPayment(result.rows[0]);
  }

  static async findByBookingId(bookingId: string): Promise<Payment[]> {
    const result = await query(
      'SELECT * FROM payments WHERE booking_id = $1 ORDER BY created_at',
      [bookingId]
    );

    return result.rows.map(this.mapToPayment);
  }

  static async updateStatus(id: string, status: PaymentStatus): Promise<Payment | null> {
    const result = await query(
      `UPDATE payments SET status = $1, updated_at = CURRENT_TIMESTAMP
       WHERE id = $2
       RETURNING *`,
      [status, id]
    );

    if (result.rows.length === 0) return null;

    return this.mapToPayment(result.rows[0]);
  }

  private static mapToPayment(row: any): Payment {
    return {
      id: row.id,
      bookingId: row.booking_id,
      amount: parseFloat(row.amount),
      status: row.status,
      paymentMethod: row.payment_method,
      transactionId: row.transaction_id,
      createdAt: row.created_at,
      updatedAt: row.updated_at
    };
  }
}
