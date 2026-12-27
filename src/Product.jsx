import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Stepper, useShop } from './App'
import { addToBag, rm, useBag } from './store'

export default function Product() {
  const { id } = useParams(), { products, error, openBag } = useShop(), bag = useBag()
  const [n, setN] = useState(1)
  const p = products?.find((x) => x.id === Number(id))
  if (!p) return <main className="narrow">{error ? <p role="alert">{error}</p> : products && <><h1>We no longer sell this.</h1><p><Link to="/#shop">See what is on the shelf</Link></p></>}</main>
  const left = p.stock - (bag[p.id] || 0)
  return (
    <main className="product" key={p.id}>
      <img src={p.image_url} alt={`${p.name} in its glass bottle, sun coming through`} width="1100" height="1100" />
      <div>
        <h1>{p.name}</h1>
        <p className="price">{rm(p.price)}</p>
        <p>{p.description}</p>
        {p.stock > 0 ? (
          <>
            <div className="add">
              {left > 0 && <Stepper value={Math.min(n, left)} max={left} label={p.name} onChange={(v) => setN(Math.max(1, v))} />}
              <button className="button" disabled={left < 1} onClick={() => { addToBag(p.id, Math.min(n, left)); setN(1); openBag() }}>{left < 1 ? 'All of them are in your bag' : 'Add to bag'}</button>
            </div>
            {p.stock < 10 && <p className="note">{p.stock} left</p>}
          </>
        ) : <p className="note">Sold out for now.</p>}
      </div>
      <nav aria-label="Other products">{products.filter((x) => x.id !== p.id).map((x) => <Link key={x.id} to={`/product/${x.id}`} aria-label={x.name}><img src={x.image_url} alt="" loading="lazy" /></Link>)}</nav>
    </main>
  )
}
