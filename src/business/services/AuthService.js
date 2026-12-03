import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { UserRepository } from '../../data/repositories/UserRepository.js';

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-me';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '2h';
const SALT_ROUNDS = 10;

/**
 * AuthService - Capa de Negocio
 * Responsabilidad: Registro, login y emisión/verificación de tokens JWT
 */
export class AuthService {

  static async register(username, email, password) {
    if (!username || username.trim().length < 3) {
      throw new Error('Username must be at least 3 characters');
    }
    if (!password || password.length < 6) {
      throw new Error('Password must be at least 6 characters');
    }

    const existing = await UserRepository.findByUsername(username.trim());
    if (existing) {
      throw new Error('Username already exists');
    }
    if (email) {
      const existingEmail = await UserRepository.findByEmail(email.trim());
      if (existingEmail) {
        throw new Error('Email already exists');
      }
    }

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
    const user = await UserRepository.create(username.trim(), email?.trim() || null, passwordHash);
    return this.generateToken(user);
  }

  static async login(username, password) {
    if (!username || !password) {
      throw new Error('Username and password are required');
    }

    const user = await UserRepository.findByUsername(username.trim());
    if (!user) {
      throw new Error('Invalid credentials');
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      throw new Error('Invalid credentials');
    }

    return this.generateToken(user);
  }

  static generateToken(user) {
    const token = jwt.sign(
      { id: user.id, username: user.username, email: user.email },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );
    return {
      token,
      user: user.toSafeJSON ? user.toSafeJSON() : user
    };
  }

  static verifyToken(token) {
    try {
      return jwt.verify(token, JWT_SECRET);
    } catch (error) {
      return null;
    }
  }

  static async getUserById(id) {
    const user = await UserRepository.findById(id);
    return user ? user.toSafeJSON() : null;
  }
}
