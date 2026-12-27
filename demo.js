// The same shop on an in-memory SQLite database with sample orders, so it runs without MySQL.
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { randomBytes } from 'node:crypto';
import bcrypt from 'bcrypt';
import createApi from './api.js';

export function sqlite() {
  const db = new DatabaseSync(':memory:');
  db.exec(readFileSync(new URL('schema.sql', import.meta.url), 'utf8').replaceAll('INT AUTO_INCREMENT PRIMARY KEY', 'INTEGER PRIMARY KEY').replace(/ENUM\([^)]*\)/g, 'TEXT'));
  const run = async (sql, params = []) => {
    const s = db.prepare(sql), p = params.map((x) => (x instanceof Date ? x.toISOString() : x));
    if (/^SELECT/.test(sql)) return s.all(...p);
    const r = s.run(...p);
    return { affectedRows: r.changes, insertId: Number(r.lastInsertRowid) };
  };
  // One connection, so everything waits its turn while a transaction is open.
  let queue = Promise.resolve();
  const next = (job) => { const r = queue.then(job); queue = r.catch(() => {}); return r; };
  return {
    query: (sql, params) => next(() => run(sql, params)),
    transaction: (fn) => next(async () => {
      db.exec('BEGIN');
      try { const r = await fn(run); db.exec('COMMIT'); return r; } catch (e) { db.exec('ROLLBACK'); throw e; }
    }),
  };
}

export const PRODUCTS = [
  ['Cleanser', 'Morning and evening', 'A clear gel that rinses off without leaving skin tight. Two pumps on a wet face, a minute of slow circles, then warm water.', 68, 24, '/shots/cleanser.webp'],
  ['Toner', 'After cleansing', 'As light as water. Press it in with your palms while your face is still damp, and skip the cotton pad.', 72, 18, '/shots/toner.webp'],
  ['Serum', 'Morning', 'Five drops for the whole face and neck. It sinks in quickly, so cream or sun cream can go straight on top.', 148, 6, '/shots/serum.webp'],
  ['Cream', 'Evening', 'Rich in the jar and light once it is on. Warm a small scoop between your fingers first.', 126, 31, '/shots/cream.webp'],
  ['Oil', 'Evening', 'The last step on dry nights. Three drops, pressed in and never rubbed.', 98, 0, '/shots/oil.webp'],
  ['Sun cream', 'Morning', 'The step that matters most and the one people skip. Two finger lengths, and again at noon if you are outside.', 84, 40, '/shots/spf.webp'],
];

let sample;
async function seed({ query }) {
  const password = await (sample ??= bcrypt.hash('demo-only', 10));
  for (const p of PRODUCTS) await query('INSERT INTO products (name, category, description, price, stock, image_url) VALUES (?, ?, ?, ?, ?, ?)', p);
  const people = [['Yi Jian', 'admin@example.com', 'admin'], ['Aina Rahman', 'aina@example.com', 'customer'], ['Mei Ling Tan', 'meiling@example.com', 'customer'], ['Priya Nair', 'priya@example.com', 'customer']];
  for (const [name, email, role] of people) await query('INSERT INTO users (username, email, password, address, role) VALUES (?, ?, ?, ?, ?)', [name, email, password, '12 Jalan Contoh', role]);
  const orders = [[3, 9, 'Shipped', [[1, 1], [6, 2]]], [4, 6, 'Cancelled', [[5, 1]]], [2, 5, 'Shipped', [[3, 1], [4, 1]]], [4, 2, 'Shipped', [[2, 1], [1, 1]]], [3, 1, 'Pending', [[3, 1]]], [2, 0, 'Pending', [[4, 1], [6, 1]]]];
  for (const [user, days, status, items] of orders) {
    const total = 15 + items.reduce((s, [p, n]) => s + PRODUCTS[p - 1][3] * n, 0);
    const { insertId } = await query('INSERT INTO orders (user_id, full_name, address, total_amount, status, created_at) VALUES (?, ?, ?, ?, ?, ?)', [user, people[user - 1][0], '12 Jalan Contoh, Johor Bahru, 80000', total, status, new Date(Date.now() - days * 864e5)]);
    for (const [p, n] of items) await query('INSERT INTO order_items (order_id, product_id, product_name, price, quantity) VALUES (?, ?, ?, ?, ?)', [insertId, p, PRODUCTS[p - 1][0], PRODUCTS[p - 1][3], n]);
  }
}

// Online, the rows live in the visitor's own browser and come along with every request. Vercel runs several
// servers that share no memory, and this way nobody's name or address stays on any of them.
const TABLES = ['users', 'products', 'orders', 'order_items'];
export async function visit(req, res) {
  const bad = () => { res.statusCode = 400; res.setHeader('Content-Type', 'application/json'); res.end('{}'); };
  let sent = '', call;
  for await (const chunk of req) if ((sent += chunk).length > 1e6) return bad();
  try { call = JSON.parse(sent); } catch { return bad(); }
  if (typeof call?.path !== 'string') return bad();

  // Yesterday's shop is thrown away, or "today" would be empty.
  const day = new Date().toDateString();
  let db = sqlite();
  try {
    if (call.saved?.day !== day) throw new Error('Start over');
    for (const [i, t] of TABLES.entries()) for (const row of call.saved.rows[i]) {
      const names = Object.keys(row);
      // The browser can send anything: plain column names only, and no password hash that takes hours to check.
      if (names.some((n) => !/^\w+$/.test(n)) || (row.password && !row.password.startsWith('$2b$10$'))) throw new Error('Not ours');
      await db.query(`INSERT INTO ${t} (${names}) VALUES (${names.map(() => '?')})`, Object.values(row));
    }
  } catch { db = sqlite(); await seed(db); }

  req.url = `/api${call.path}`;
  req.method = String(call.method);
  req.body = call.body;
  const end = res.end;
  res.end = (answer) => {
    Promise.all(TABLES.map((t) => db.query(`SELECT * FROM ${t}`))).then((rows) => {
      const out = JSON.stringify({ data: JSON.parse(answer), saved: req.method === 'GET' ? undefined : { day, rows } });
      res.setHeader('Content-Length', Buffer.byteLength(out));
      end.call(res, out);
    });
    return res;
  };
  createApi({ ...db, secret: 'demo' })(req, res);
}

if (import.meta.main) {
  const db = sqlite(), { PORT = 8082 } = process.env;
  await seed(db);
  createApi({ ...db, secret: randomBytes(32).toString('hex') }).listen(PORT, () => console.log(`Demo shop on http://localhost:${PORT}. Sign in as admin@example.com or aina@example.com, password demo-only`));
}
