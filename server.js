import mysql from 'mysql2/promise';
import createApi from './api.js';

const { DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME, JWT_SECRET, PORT = 8082 } = process.env;
if (!DB_USER || !DB_PASSWORD || !DB_NAME || !JWT_SECRET) throw new Error('Fill in .env first, see .env.example');

const pool = mysql.createPool({ host: DB_HOST, port: DB_PORT, user: DB_USER, password: DB_PASSWORD, database: DB_NAME, decimalNumbers: true });
const on = (c) => async (sql, params) => (await c.query(sql, params))[0];
async function transaction(fn) {
  const c = await pool.getConnection();
  try {
    await c.beginTransaction();
    const result = await fn(on(c));
    await c.commit();
    return result;
  } catch (e) { await c.rollback(); throw e; } finally { c.release(); }
}

createApi({ query: on(pool), transaction, secret: JWT_SECRET }).listen(PORT, () => console.log(`Lumière on http://localhost:${PORT}`));
