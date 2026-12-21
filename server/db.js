import 'dotenv/config';
import pkg from 'pg';
const { Pool } = pkg;

const pool = new Pool({
  connectionString: process.env.DB_URL,
  ssl: process.env.DATABASE_URL ? { rejectUnauthorized: false } : false
});

async function initDB() {
  try {
    const client = await pool.connect();
    console.log('PostgreSQL connected successfully!');

    await client.query(`
      CREATE TABLE IF NOT EXISTS applicants (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        age INTEGER,
        gender VARCHAR(50),
        dob DATE,
        email VARCHAR(255) UNIQUE NOT NULL,
        phone VARCHAR(50) NOT NULL,
        emergency_contact VARCHAR(50),
        address TEXT,
        programme VARCHAR(255) NOT NULL,
        course VARCHAR(255),
        study_option VARCHAR(100),
        identity_document VARCHAR(255),
        academic_certificate VARCHAR(255),
        passport_photo VARCHAR(255),
        status VARCHAR(50) DEFAULT 'pending',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    console.log('Applicants table is ready!');
    client.release();
  } catch (error) {
    console.error('PostgreSQL initialization error:', error.message);
  }
}

initDB();

export default pool;
