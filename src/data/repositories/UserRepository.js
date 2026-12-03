import pool from '../../config/database.js';
import { User } from '../../models/User.js';

/**
 * UserRepository - Capa de Datos
 * Responsabilidad: Acceso a la tabla users en la base de datos
 */
export class UserRepository {

  static async findByUsername(username) {
    const result = await pool.query(
      'SELECT id, username, email, password_hash, created_at FROM users WHERE username = $1',
      [username]
    );
    return this.mapRow(result.rows[0]);
  }

  static async findByEmail(email) {
    const result = await pool.query(
      'SELECT id, username, email, password_hash, created_at FROM users WHERE email = $1',
      [email]
    );
    return this.mapRow(result.rows[0]);
  }

  static async findById(id) {
    const result = await pool.query(
      'SELECT id, username, email, password_hash, created_at FROM users WHERE id = $1',
      [id]
    );
    return this.mapRow(result.rows[0]);
  }

  static async create(username, email, passwordHash) {
    const result = await pool.query(
      'INSERT INTO users (username, email, password_hash, created_at) VALUES ($1, $2, $3, NOW()) RETURNING id, username, email, created_at',
      [username, email, passwordHash]
    );
    return this.mapRow(result.rows[0]);
  }

  static mapRow(row) {
    if (!row) return null;
    return new User(row.id, row.username, row.email, row.password_hash, row.created_at);
  }
}
