import pg from 'pg';

const { Pool } = pg;

const connectionString = process.env.DATABASE_URL;
const isRemoteDb =
    connectionString &&
    !connectionString.includes('localhost') &&
    !connectionString.includes('127.0.0.1');

export const pool = new Pool({
    connectionString,
    ...(isRemoteDb ? { ssl: { rejectUnauthorized: false } } : {}),
});

pool.on('error', (err) => {
    console.error('Unexpected PostgreSQL pool error:', err.message);
});

export async function checkDbConnection() {
    if (!process.env.DATABASE_URL) {
        return { connected: false, reason: 'DATABASE_URL is not configured' };
    }

    try {
        await pool.query('SELECT 1');
        return { connected: true };
    } catch (err) {
        return { connected: false, reason: err.message };
    }
}
