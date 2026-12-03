import pool from '../src/config/database.js';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';

dotenv.config();

const username = process.env.SEED_USERNAME || 'admin';
const password = process.env.SEED_PASSWORD || 'admin123';
const email = process.env.SEED_EMAIL || 'admin@example.com';

async function seed() {
  try {
    const existing = await pool.query('SELECT id FROM users WHERE username = $1', [username]);
    if (existing.rows.length > 0) {
      console.log(`User "${username}" already exists. Skipping.`);
      await pool.end();
      return;
    }

    const hash = await bcrypt.hash(password, 10);
    await pool.query(
      'INSERT INTO users (username, email, password_hash, created_at) VALUES ($1, $2, $3, NOW())',
      [username, email, hash]
    );

    console.log(`User "${username}" created successfully.`);
    await pool.end();
    process.exit(0);
  } catch (error) {
    console.error('Seed failed:', error.message);
    console.error('Make sure the users table exists (see schema.sql) and DATABASE_URL is set.');
    process.exit(1);
  }
}

seed();
