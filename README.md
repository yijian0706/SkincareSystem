# Lumière

A skincare shop with a stock room behind it. React, Express and MySQL.

Six products in coloured glass on a white table. On the home page the sun moves from morning to evening as you scroll.

## Try it without a database

```
npm install
npm run build
npm run demo
```

Open http://localhost:8082. Sign in as `aina@example.com` (customer) or `admin@example.com` (admin), password `demo-only`. The demo keeps everything in memory and forgets it when you stop it.

## Put the demo online

Import the repository in Vercel and deploy, `vercel.json` does the rest. No database and no environment variables. Every visitor gets their own copy of the sample data, kept in their browser and started over each day.

## Run it on MySQL

1. Load `schema.sql` into an empty database.
2. Copy `.env.example` to `.env` and fill it in. The server will not start without it.
3. `npm run build`, then `npm start`.
4. Create an account in the shop, then make it an admin once: `UPDATE users SET role = 'admin' WHERE email = '...'`.

## How it is kept honest

- The browser sends product ids and quantities. Prices, shipping, discount and total are worked out on the server.
- An order, its stock and its reward code change in one transaction. If one bottle is gone, nothing is taken.
- Two people cannot buy the same last bottle: stock is only lowered when there is enough of it.
- Every admin address checks the role in the database on each request. Customers can only read their own orders.
- There is no payment step and no card field. Connect a payment provider before selling anything.

`npm test` checks all of this.

## Files

- `api.js` every address the shop calls
- `server.js` runs it on MySQL, `demo.js` on in-memory SQLite
- `src/` the shop and the admin pages
