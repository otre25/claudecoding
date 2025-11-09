import { query } from '../database/config';
import bcrypt from 'bcrypt';
import { User, UserRole } from 'shared';

export class UserModel {
  static async create(
    email: string,
    password: string,
    firstName: string,
    lastName: string,
    phone: string,
    role: UserRole = UserRole.GUEST
  ): Promise<User> {
    const passwordHash = await bcrypt.hash(password, 10);

    const result = await query(
      `INSERT INTO users (email, password_hash, first_name, last_name, phone, role)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, email, first_name, last_name, phone, role, created_at, updated_at`,
      [email, passwordHash, firstName, lastName, phone, role]
    );

    return this.mapToUser(result.rows[0]);
  }

  static async findByEmail(email: string): Promise<(User & { passwordHash: string }) | null> {
    const result = await query(
      'SELECT * FROM users WHERE email = $1',
      [email]
    );

    if (result.rows.length === 0) return null;

    return this.mapToUserWithPassword(result.rows[0]);
  }

  static async findById(id: string): Promise<User | null> {
    const result = await query(
      'SELECT id, email, first_name, last_name, phone, role, created_at, updated_at FROM users WHERE id = $1',
      [id]
    );

    if (result.rows.length === 0) return null;

    return this.mapToUser(result.rows[0]);
  }

  static async verifyPassword(password: string, hash: string): Promise<boolean> {
    return bcrypt.compare(password, hash);
  }

  private static mapToUser(row: any): User {
    return {
      id: row.id,
      email: row.email,
      firstName: row.first_name,
      lastName: row.last_name,
      phone: row.phone,
      role: row.role,
      createdAt: row.created_at,
      updatedAt: row.updated_at
    };
  }

  private static mapToUserWithPassword(row: any): User & { passwordHash: string } {
    return {
      ...this.mapToUser(row),
      passwordHash: row.password_hash
    };
  }
}
