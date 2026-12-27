import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useShop } from './App'
import { api, emptyBag, rm, useUser } from './store'

const SHIPPING = 15

export default function Checkout() {
  const user = useUser(), go = useNavigate(), { lines, subtotal, load, products } = useShop()
  const [code, setCode] = useState('')
  const [promo, setPromo] = useState(null)
  const [promoError, setPromoError] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function apply() {
    setPromoError('')
    try { setPromo({ code, ...(await api('/promo', { code })) }) } catch (e) { setPromoError(e.message) }
  }
  async function order(e) {
    e.preventDefault()
    setBusy(true); setError('')
    try {
      const done = await api('/checkout', { ...Object.fromEntries(new FormData(e.currentTarget)), promo: promo?.code, items: lines.map(({ p, n }) => ({ id: p.id, quantity: n })) })
      go('/orders', { state: done, replace: true })
      emptyBag()
    } catch (err) { setError(err.message); setBusy(false) }
    load()
  }

  if (!products) return <main className="narrow" />
  if (!lines.length) return <main className="narrow"><h1>Your bag is empty.</h1><p><Link to="/#shop">Back to the shelf</Link></p></main>
  return (
    <main className="checkout">
      <form onSubmit={order}>
        <h1>Where should it go?</h1>
        <label>Name<input name="name" autoComplete="name" defaultValue={user.username} required maxLength={80} /></label>
        <label>Street address<input name="address" autoComplete="street-address" defaultValue={user.address} required maxLength={200} /></label>
        <div className="two">
          <label>City<input name="city" autoComplete="address-level2" required maxLength={80} /></label>
          <label>Postcode<input name="postcode" autoComplete="postal-code" inputMode="numeric" required maxLength={12} /></label>
        </div>
        <button className="button" disabled={busy}>{busy ? 'Placing your order' : `Place order, ${rm(subtotal + SHIPPING - (promo?.discount || 0))}`}</button>
        {error && <p className="error" role="alert">{error}</p>}
        <p className="note">This is a demo shop, so there is no payment step.</p>
      </form>
      <aside aria-label="Your order">
        <ul>
          {lines.map(({ p, n }) => <li key={p.id}><img src={p.image_url} alt="" /><span><b>{p.name}</b>{n > 1 && `${n} bottles`}</span><span>{rm(p.price * n)}</span></li>)}
        </ul>
        <div className="code">
          <input value={code} onChange={(e) => setCode(e.target.value)} disabled={!!promo} placeholder="Reward code" aria-label="Reward code" />
          <button type="button" className="button plain" disabled={!code.trim() || !!promo} onClick={apply}>{promo ? 'Applied' : 'Apply'}</button>
        </div>
        {promoError && <p className="error" role="alert">{promoError}</p>}
        <dl>
          <dt>Products</dt><dd>{rm(subtotal)}</dd>
          <dt>Shipping</dt><dd>{rm(SHIPPING)}</dd>
          {promo && <><dt>Reward</dt><dd>minus {rm(promo.discount)}</dd></>}
          <dt className="sum">Total</dt><dd className="sum">{rm(subtotal + SHIPPING - (promo?.discount || 0))}</dd>
        </dl>
      </aside>
    </main>
  )
}
