import { query } from '../database/config';
import { Document } from 'shared';

export class DocumentModel {
  static async create(
    bookingId: string,
    userId: string,
    type: 'id_card' | 'passport' | 'driving_license' | 'contract',
    filePath: string,
    fileName: string
  ): Promise<Document> {
    const result = await query(
      `INSERT INTO documents (booking_id, user_id, type, file_path, file_name)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [bookingId, userId, type, filePath, fileName]
    );

    return this.mapToDocument(result.rows[0]);
  }

  static async findByBookingId(bookingId: string): Promise<Document[]> {
    const result = await query(
      'SELECT * FROM documents WHERE booking_id = $1 ORDER BY uploaded_at',
      [bookingId]
    );

    return result.rows.map(this.mapToDocument);
  }

  private static mapToDocument(row: any): Document {
    return {
      id: row.id,
      bookingId: row.booking_id,
      userId: row.user_id,
      type: row.type,
      filePath: row.file_path,
      fileName: row.file_name,
      uploadedAt: row.uploaded_at
    };
  }
}
