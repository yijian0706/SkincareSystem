import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { useShop } from './App'
import { rm } from './store'

const FRAMES = 21
const DAY = [
  ['Morning', 'Cleanser, serum, sun cream.'],
  ['Noon', 'Sun cream, once more.'],
  ['Evening', 'Cleanser, toner, cream, a little oil.'],
]

// 21 photographs of the same table with the sun in a different place, blended by scroll.
function Sun() {
  const box = useRef(null), canvas = useRef(null)
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const c = canvas.current, x = c.getContext('2d'), el = box.current
    const src = (i) => `/day/${String(i).padStart(2, '0')}.webp`
    const frames = Array.from({ length: FRAMES }, () => new Image())
    let at = 0, raf = 0
    const ready = (im) => im.complete && im.naturalWidth
    const near = (i) => { for (let d = 0; d < FRAMES; d++) for (const j of [i - d, i + d]) if (frames[j] && ready(frames[j])) return frames[j]; return null }
    const draw = () => {
      raf = 0
      const p = Math.min(1, Math.max(0, -el.getBoundingClientRect().top / (el.offsetHeight - innerHeight))), goal = p * (FRAMES - 1)
      at += (goal - at) * .18
      if (Math.abs(goal - at) < .01) at = goal
      const i = Math.floor(at), a = near(i), b = near(Math.min(FRAMES - 1, i + 1))
      if (a) { x.globalAlpha = 1; x.drawImage(a, 0, 0); x.globalAlpha = at - i; if (b) x.drawImage(b, 0, 0) }
      el.dataset.part = p < .36 ? 0 : p < .7 ? 1 : 2
      if (at !== goal) ask()
    }
    const ask = () => { raf ||= requestAnimationFrame(draw) }
    // Coarse frames first, so an early scroll already moves the light.
    const order = [...frames.keys()].sort((m, n) => (m % 5 !== 0) - (n % 5 !== 0))
    for (const i of order) { frames[i].onload = ask; frames[i].src = src(i) }
    addEventListener('scroll', ask, { passive: true })
    return () => { removeEventListener('scroll', ask); cancelAnimationFrame(raf) }
  }, [])
  return (
    <section className="day" ref={box} data-part="0">
      <div>
        <h1>Skincare for <br />the whole day.</h1>
        <ol>{DAY.map(([when, what]) => <li key={when}><b>{when}</b> {what}</li>)}</ol>
        <canvas ref={canvas} width="1600" height="900" role="img" aria-label="Six coloured glass bottles on a white table. Sunlight passes through them and paints the table blue, green, orange, pink, yellow and violet." />
      </div>
    </section>
  )
}

export default function Home() {
  const { products, error } = useShop()
  return (
    <main>
      <Sun />
      <section className="shelf" id="shop" aria-label="Shop">
        {error && <p role="alert">{error}</p>}
        {products?.map((p) => (
          <Link key={p.id} to={`/product/${p.id}`}>
            <img src={p.image_url} alt="" width="1100" height="1100" loading="lazy" />
            <h2>{p.name}</h2>
            <p>{p.category}</p>
            <p className="price">{p.stock ? rm(p.price) : 'Sold out'}</p>
          </Link>
        ))}
      </section>
    </main>
  )
}
