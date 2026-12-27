import express from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

const SHIPPING = 15, REWARD_AT = 500, REWARD = 20, CODE = 'LUMIERE500';

class Refused extends Error { constructor(message, code = 400) { super(message); this.code = code; } }
const text = (v, max, message) => {
  if (typeof v !== 'string' || !v.trim() || v.trim().length > max) throw new Refused(message);
  return v.trim();
};
const whole = (v, min, max, message) => {
  if (!Number.isInteger(v) || v < min || v > max) throw new Refused(message);
  return v;
};
const cents = (v) => Math.round(Number(v) * 100);

// query(sql, params) resolves to rows, or { affectedRows, insertId } for writes.
// transaction(fn) runs fn(query) and rolls everything back if it throws. MySQL in server.js, SQLite in demo.js.
export default function createApi({ query, transaction, secret, now = () => new Date() }) {
  const api = express.Router();
  api.use(express.json());

  // The account is read from the database each time, so removing it or its role works at once.
  const signedIn = async (req, res, next) => {
    let id;
    try { ({ id } = jwt.verify((req.headers.authorization || '').split(' ')[1], secret)); } catch { throw new Refused('Please sign in again.', 401); }
    [req.user] = await query('SELECT id, role FROM users WHERE id = ?', [id]);
    if (!req.user) throw new Refused('Please sign in again.', 401);
    next();
  };
  const admin = [signedIn, (req, res, next) => {
    if (req.user.role !== 'admin') throw new Refused('Only admins can see this.', 403);
    next();
  }];
  const session = ({ id, username, address, role }) => ({ token: jwt.sign({ id }, secret, { expiresIn: '7d' }), user: { username, address, role } });

  api.post('/register', async (req, res) => {
    const b = req.body || {};
    const username = text(b.username, 80, 'Enter your name.'), email = text(b.email, 190, 'Enter your email.').toLowerCase();
    if (!/^\S+@\S+\.\S+$/.test(email)) throw new Refused('That email does not look right.');
    if (typeof b.password !== 'string' || b.password.length < 8) throw new Refused('Use a password of at least 8 characters.');
    if ((await query('SELECT id FROM users WHERE email = ?', [email])).length) throw new Refused('That email already has an account.');
    const { insertId } = await query('INSERT INTO users (username, email, password) VALUES (?, ?, ?)', [username, email, await bcrypt.hash(b.password, 10)]);
    res.json(session({ id: insertId, username, address: '', role: 'customer' }));
  });

  api.post('/login', async (req, res) => {
    const [user] = await query('SELECT * FROM users WHERE email = ?', [String(req.body?.email ?? '').trim().toLowerCase()]);
    if (!user || !(await bcrypt.compare(String(req.body?.password ?? ''), user.password))) throw new Refused('Email or password is wrong.', 401);
    res.json(session(user));
  });

  api.get('/products', async (req, res) => {
    res.json(await query('SELECT id, name, category, description, price, stock, image_url FROM products WHERE is_active = 1 ORDER BY id'));
  });

  const reward = async (q, userId, code) => {
    if (String(code).trim().toUpperCase() !== CODE) throw new Refused('That code does not exist.');
    const [user] = await q('SELECT has_loyalty_promo FROM users WHERE id = ?', [userId]);
    if (user?.has_loyalty_promo === 2) throw new Refused('You have already used this code.');
    if (user?.has_loyalty_promo !== 1) throw new Refused(`This code unlocks once you have spent RM ${REWARD_AT}.`);
    return REWARD;
  };
  api.post('/promo', signedIn, async (req, res) => res.json({ discount: await reward(query, req.user.id, req.body?.code) }));

  // The browser sends product ids and quantities only. Prices, stock and the discount all come from here.
  api.post('/checkout', signedIn, async (req, res) => {
    const b = req.body || {};
    const name = text(b.name, 80, 'Enter the name for the parcel.');
    const address = [text(b.address, 200, 'Enter the street address.'), text(b.city, 80, 'Enter the city.'), text(b.postcode, 12, 'Enter the postcode.')].join(', ');
    if (!Array.isArray(b.items) || !b.items.length || b.items.length > 50) throw new Refused('Your bag is empty.');
    const wanted = new Map();
    for (const i of b.items) wanted.set(whole(i?.id, 1, 2 ** 31, 'Unknown product.'), (wanted.get(i.id) || 0) + whole(i?.quantity, 1, 99, 'Choose between 1 and 99 of each.'));

    res.json(await transaction(async (q) => {
      const lines = [];
      // Always in the same order, so two shoppers with the same products cannot lock each other out.
      for (const [id, quantity] of [...wanted].sort((x, y) => x[0] - y[0])) {
        const [p] = await q('SELECT id, name, price, stock FROM products WHERE id = ? AND is_active = 1', [id]);
        if (!p) throw new Refused('Something in your bag is no longer sold.');
        const { affectedRows } = await q('UPDATE products SET stock = stock - ? WHERE id = ? AND stock >= ?', [quantity, id, quantity]);
        if (!affectedRows) throw new Refused(p.stock ? `Only ${p.stock} of ${p.name} left.` : `${p.name} has just sold out.`);
        lines.push({ ...p, quantity });
      }
      let discount = 0;
      if (b.promo) {
        discount = await reward(q, req.user.id, b.promo);
        const { affectedRows } = await q('UPDATE users SET has_loyalty_promo = 2 WHERE id = ? AND has_loyalty_promo = 1', [req.user.id]);
        if (!affectedRows) throw new Refused('You have already used this code.');
      }
      const total = (lines.reduce((s, l) => s + cents(l.price) * l.quantity, 0) + cents(SHIPPING) - cents(discount)) / 100;
      const { insertId: id } = await q('INSERT INTO orders (user_id, full_name, address, discount, total_amount, created_at) VALUES (?, ?, ?, ?, ?, ?)', [req.user.id, name, address, discount, total, now()]);
      for (const l of lines) await q('INSERT INTO order_items (order_id, product_id, product_name, price, quantity) VALUES (?, ?, ?, ?, ?)', [id, l.id, l.name, l.price, l.quantity]);
      const [{ spent }] = await q("SELECT SUM(total_amount) AS spent FROM orders WHERE user_id = ? AND status <> 'Cancelled'", [req.user.id]);
      const unlocked = Number(spent) >= REWARD_AT && (await q('UPDATE users SET has_loyalty_promo = 1 WHERE id = ? AND has_loyalty_promo = 0', [req.user.id])).affectedRows > 0;
      return { id, total, code: unlocked ? CODE : null };
    }));
  });

  const withItems = async (orders) => {
    if (!orders.length) return orders;
    const items = await query(`SELECT oi.order_id, oi.product_name, oi.price, oi.quantity, p.image_url FROM order_items oi LEFT JOIN products p ON p.id = oi.product_id WHERE oi.order_id IN (${orders.map(() => '?').join()}) ORDER BY oi.id`, orders.map((o) => o.id));
    return orders.map((o) => ({ ...o, items: items.filter((i) => i.order_id === o.id) }));
  };
  api.get('/orders', signedIn, async (req, res) => res.json(await withItems(await query('SELECT * FROM orders WHERE user_id = ? ORDER BY id DESC', [req.user.id]))));

  api.get('/admin/orders', admin, async (req, res) => res.json(await withItems(await query('SELECT o.*, u.username FROM orders o JOIN users u ON u.id = o.user_id ORDER BY o.id DESC LIMIT 200'))));

  // An order leaves Pending once. Cancelling puts its bottles back on the shelf.
  api.put('/admin/orders/:id', admin, async (req, res) => {
    const id = Number(req.params.id), { status } = req.body || {};
    if (!['Shipped', 'Cancelled'].includes(status)) throw new Refused('Ship or cancel the order.');
    await transaction(async (q) => {
      const { affectedRows } = await q("UPDATE orders SET status = ? WHERE id = ? AND status = 'Pending'", [status, id]);
      if (!affectedRows) throw new Refused('This order was already handled.');
      if (status === 'Cancelled') for (const i of await q('SELECT product_id, quantity FROM order_items WHERE order_id = ? ORDER BY product_id', [id])) await q('UPDATE products SET stock = stock + ? WHERE id = ?', [i.quantity, i.product_id]);
    });
    res.json({});
  });

  api.get('/admin/users', admin, async (req, res) => res.json(await query("SELECT u.id, u.username, u.email, u.address, u.role, COUNT(o.id) AS orders, COALESCE(SUM(o.total_amount), 0) AS spent FROM users u LEFT JOIN orders o ON o.user_id = u.id AND o.status <> 'Cancelled' GROUP BY u.id, u.username, u.email, u.address, u.role ORDER BY u.id")));
  api.put('/admin/users/:id', admin, async (req, res) => {
    const b = req.body || {}, id = Number(req.params.id);
    if (!['customer', 'admin'].includes(b.role)) throw new Refused('Choose a role.');
    if (id === req.user.id && b.role !== 'admin') throw new Refused('You cannot take away your own admin role.');
    const email = text(b.email, 190, 'Enter an email.').toLowerCase();
    if ((await query('SELECT id FROM users WHERE email = ? AND id <> ?', [email, id])).length) throw new Refused('Another account uses that email.');
    await query('UPDATE users SET username = ?, email = ?, address = ?, role = ? WHERE id = ?', [text(b.username, 80, 'Enter a name.'), email, String(b.address ?? '').slice(0, 255), b.role, id]);
    res.json({});
  });

  const product = (b = {}) => {
    const price = Number(b.price), image = String(b.image_url ?? '').trim();
    if (!(price > 0 && price < 1e6)) throw new Refused('Enter a price above zero.');
    if (image && !/^(\/|https:\/\/)/.test(image)) throw new Refused('The picture address must start with https:// or /.');
    return [text(b.name, 80, 'Enter a name.'), String(b.category ?? '').trim().slice(0, 80), String(b.description ?? '').trim().slice(0, 600), cents(price) / 100, whole(Number(b.stock), 0, 1e6, 'Enter the stock as a whole number.'), image.slice(0, 255), b.is_active ? 1 : 0];
  };
  api.get('/admin/products', admin, async (req, res) => res.json(await query('SELECT * FROM products ORDER BY id')));
  api.post('/admin/products', admin, async (req, res) => {
    await query('INSERT INTO products (name, category, description, price, stock, image_url, is_active) VALUES (?, ?, ?, ?, ?, ?, ?)', product(req.body));
    res.json({});
  });
  api.put('/admin/products/:id', admin, async (req, res) => {
    await query('UPDATE products SET name = ?, category = ?, description = ?, price = ?, stock = ?, image_url = ?, is_active = ? WHERE id = ?', [...product(req.body), Number(req.params.id)]);
    res.json({});
  });
  api.delete('/admin/products/:id', admin, async (req, res) => {
    await query('DELETE FROM products WHERE id = ?', [Number(req.params.id)]);
    res.json({});
  });

  api.use((req, res) => res.status(404).json({ message: 'Nothing here.' }));
  api.use((err, req, res, _next) => {
    if (err instanceof Refused) return res.status(err.code).json({ message: err.message });
    if (err.status === 400) return res.status(400).json({ message: 'That request could not be read.' });
    console.error(err);
    res.status(500).json({ message: 'Something went wrong on our side. Try again.' });
  });

  const app = express();
  app.use('/api', api);
  // After `npm run build` the same server also hands out the shop itself.
  app.use(express.static('dist'));
  app.get('/{*page}', (req, res) => res.sendFile('index.html', { root: 'dist' }));
  return app;
}
