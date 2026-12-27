import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import createApi from './api.js';
import { PRODUCTS, sqlite, visit } from './demo.js';

test('shop API', async (t) => {
  const db = sqlite();
  for (const p of PRODUCTS) await db.query('INSERT INTO products (name, category, description, price, stock, image_url) VALUES (?, ?, ?, ?, ?, ?)', p);
  const server = createApi({ ...db, secret: 'test' }).listen(0);
  t.after(() => server.close());
  const call = async (path, body, token, method = body ? 'POST' : 'GET') => {
    const r = await fetch(`http://localhost:${server.address().port}/api${path}`, { method, headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: body && JSON.stringify(body) });
    const data = await r.json();
    return Array.isArray(data) ? data : { code: r.status, ...data };
  };
  const join = async (email) => (await call('/register', { username: email, email, password: 'long enough', role: 'admin' })).token;
  const stock = async (id) => (await db.query('SELECT stock FROM products WHERE id = ?', [id]))[0].stock;
  const to = { name: 'Amy', address: '1 Road', city: 'JB', postcode: '80000' };
  const amy = await join('amy@example.com'), ben = await join('ben@example.com');

  // nobody becomes an admin by asking, and every admin address is locked
  for (const [path, method] of [['/admin/orders'], ['/admin/users'], ['/admin/products'], ['/admin/orders/1', 'PUT'], ['/admin/users/1', 'PUT'], ['/admin/products/1', 'PUT'], ['/admin/products/1', 'DELETE'], ['/admin/products', 'POST']]) {
    const body = method && method !== 'DELETE' ? {} : undefined;
    assert.equal((await call(path, body, amy, method)).code, 403, path);
    assert.equal((await call(path, body, 'nonsense', method)).code, 401, path);
  }
  assert.equal((await call('/checkout', { ...to, items: [{ id: 1, quantity: 1 }] })).code, 401);

  // a price sent by the browser is ignored: serum is RM 148 plus RM 15 shipping
  const first = await call('/checkout', { ...to, total: 1, items: [{ id: 3, quantity: 1, price: 1 }] }, amy);
  assert.deepEqual([first.total, first.code], [163, null]);

  // a sold out item rolls back the whole order, including stock already taken
  const failed = await call('/checkout', { ...to, items: [{ id: 1, quantity: 2 }, { id: 5, quantity: 1 }] }, amy);
  assert.equal(failed.message, 'Oil has just sold out.');
  assert.equal(await stock(1), 24);
  for (const quantity of [0, -3, 1.5, 100]) assert.equal((await call('/checkout', { ...to, items: [{ id: 1, quantity }] }, amy)).code, 400);

  // five serums left and two people want three each: one of them gets them
  const race = await Promise.all([amy, ben].map((who) => call('/checkout', { ...to, items: [{ id: 3, quantity: 3 }] }, who)));
  assert.deepEqual(race.map((r) => r.code ?? 'ok').filter((c) => c === 400).length, 1);
  assert.equal(await stock(3), 2);

  // the reward unlocks at RM 500, works once, and only for its owner
  const cat = await join('cat@example.com');
  assert.match((await call('/promo', { code: 'lumiere500' }, cat)).message, /unlocks/);
  const big = await call('/checkout', { ...to, items: [{ id: 4, quantity: 4 }] }, cat);
  assert.equal(big.code, 'LUMIERE500');
  assert.equal((await call('/promo', { code: 'lumiere500' }, cat)).discount, 20);
  assert.equal((await call('/checkout', { ...to, promo: 'LUMIERE500', items: [{ id: 1, quantity: 1 }] }, cat)).total, 63);
  assert.match((await call('/checkout', { ...to, promo: 'LUMIERE500', items: [{ id: 1, quantity: 1 }] }, cat)).message, /already used/);

  // people see their own orders only
  assert.equal((await call('/orders', null, cat)).length, 2);

  // cancelling returns stock once
  await db.query("UPDATE users SET role = 'admin' WHERE email = ?", ['ben@example.com']);
  const before = await stock(4);
  await call(`/admin/orders/${(await call('/orders', null, cat)).at(-1).id}`, { status: 'Cancelled' }, ben, 'PUT');
  assert.equal(await stock(4), before + 4);
  assert.equal((await call(`/admin/orders/${(await call('/orders', null, cat)).at(-1).id}`, { status: 'Cancelled' }, ben, 'PUT')).code, 400);
  assert.equal(await stock(4), before + 4);
  assert.equal((await call('/admin/products', { name: 'X', price: -1, stock: 1 }, ben)).code, 400);
});

test('every demo visitor has their own data', async (t) => {
  const server = createServer(visit).listen(0);
  t.after(() => server.close());
  const call = async (path, { cookie = '', token, body } = {}) => {
    const r = await fetch(`http://localhost:${server.address().port}/api${path}`, { method: body ? 'POST' : 'GET', headers: { 'Content-Type': 'application/json', cookie, Authorization: `Bearer ${token}` }, body: body && JSON.stringify(body) });
    return { code: r.status, cookie: r.headers.get('set-cookie')?.split(';')[0], data: await r.json() };
  };
  const account = { username: 'Amy', email: 'amy@example.com', password: 'long enough' };
  const one = await call('/register', { body: account }), two = await call('/login', { body: { email: 'admin@example.com', password: 'demo-only' } });
  assert.deepEqual([one.code, two.code], [200, 200]);
  assert.notEqual(one.cookie, two.cookie);
  assert.equal((await call('/login', { cookie: one.cookie, body: account })).code, 200);
  assert.equal((await call('/login', { cookie: two.cookie, body: account })).code, 401);
  assert.equal((await call('/admin/users', { cookie: two.cookie, token: two.data.token })).code, 200);
  assert.equal((await call('/admin/users', { cookie: one.cookie, token: two.data.token })).code, 401);
});
