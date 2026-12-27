import { createContext, lazy, Suspense, useContext, useEffect, useRef } from 'react'
import { Link, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { rm, setInBag, signOut, useApi, useBag, useUser } from './store'
import Home from './Home'
import Product from './Product'
import Checkout from './Checkout'
import Orders from './Orders'
import Door from './Door'

const Admin = lazy(() => import('./Admin'))
const Shop = createContext(null)
// { products, lines, subtotal, openBag, load }
export const useShop = () => useContext(Shop)

export function Stepper({ value, max, onChange, label }) {
  return (
    <span className="stepper">
      <button type="button" onClick={() => onChange(value - 1)} aria-label={`One less ${label}`}><svg viewBox="0 0 24 24"><path d="M6 12h12" /></svg></button>
      <output aria-label={`${label} quantity`}>{value}</output>
      <button type="button" onClick={() => onChange(value + 1)} disabled={value >= max} aria-label={`One more ${label}`}><svg viewBox="0 0 24 24"><path d="M6 12h12M12 6v12" /></svg></button>
    </span>
  )
}

function Bag({ dialog, lines, subtotal }) {
  const go = useNavigate()
  const close = () => dialog.current.close()
  return (
    <dialog ref={dialog} className="bag" aria-label="Your bag" onClick={(e) => e.target === dialog.current && close()}>
      <div>
        <header><h2>Your bag</h2><button className="text" onClick={close}>Close</button></header>
        {lines.length ? (
          <>
            <ul>
              {lines.map(({ p, n }) => (
                <li key={p.id}>
                  <img src={p.image_url} alt="" />
                  <span><b>{p.name}</b>{rm(p.price * n)}{n > p.stock && <em>{p.stock ? `Only ${p.stock} left` : 'Sold out'}</em>}</span>
                  <Stepper value={n} max={p.stock} label={p.name} onChange={(v) => setInBag(p.id, v)} />
                </li>
              ))}
            </ul>
            <footer>
              <p><span>Before shipping</span><b>{rm(subtotal)}</b></p>
              <button className="button" onClick={() => { close(); go('/checkout') }}>Check out</button>
            </footer>
          </>
        ) : <p>Nothing in here yet. Bottles you add will wait for you, even if you close the page.</p>}
      </div>
    </dialog>
  )
}

export default function App() {
  const user = useUser(), bag = useBag(), dialog = useRef(null), { pathname, hash } = useLocation()
  const { data: products, error, load } = useApi('/products')
  const lines = (products || []).filter((p) => bag[p.id]).map((p) => ({ p, n: bag[p.id] }))
  const subtotal = lines.reduce((s, { p, n }) => s + p.price * n, 0), count = lines.reduce((s, l) => s + l.n, 0)
  const openBag = () => dialog.current.showModal()

  useEffect(() => {
    if (hash) document.querySelector(hash)?.scrollIntoView()
    else scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname, hash])

  return (
    <Shop.Provider value={{ products, error, load, lines, subtotal, openBag }}>
      <header className="top">
        <Link to="/" className="brand">Lumière</Link>
        <nav aria-label="Main">
          <Link to="/#shop" className="shop">Shop</Link>
          {user?.role === 'admin' && <Link to="/admin">Manage</Link>}
          {user ? <Link to="/orders">Orders</Link> : <Link to="/sign-in">Sign in</Link>}
          <button onClick={openBag}>Bag{count > 0 && <span aria-label={`, ${count} items`}>{count}</span>}</button>
        </nav>
      </header>
      <Suspense>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/product/:id" element={<Product />} />
          <Route path="/checkout" element={user ? <Checkout /> : <Door next="/checkout" />} />
          <Route path="/orders" element={user ? <Orders /> : <Door next="/orders" />} />
          <Route path="/sign-in" element={<Door next="/" />} />
          <Route path="/join" element={<Door next="/" join />} />
          <Route path="/admin" element={user?.role === 'admin' ? <Admin /> : <Navigate to="/sign-in" replace />} />
          <Route path="*" element={<main className="narrow"><h1>This page is not here.</h1><p><Link to="/">Back to the shop</Link></p></main>} />
        </Routes>
      </Suspense>
      <footer className="end">
        <p>A demo shop. Nothing is charged and nothing is shipped.</p>
        <p>© {new Date().getFullYear()} Tan Yi Jian</p>
        {user && <button className="text" onClick={signOut}>Sign out</button>}
      </footer>
      <Bag dialog={dialog} lines={lines} subtotal={subtotal} />
    </Shop.Provider>
  )
}
