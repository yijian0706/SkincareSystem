import { useCallback, useEffect, useState, useSyncExternalStore } from 'react'

const listeners = new Set()
const changed = () => listeners.forEach((f) => f())
addEventListener('storage', changed)
const subscribe = (f) => { listeners.add(f); return () => listeners.delete(f) }
const read = (key) => JSON.parse(localStorage.getItem(key) || 'null')
function useStored(key) {
  const raw = useSyncExternalStore(subscribe, () => localStorage.getItem(key))
  return raw ? JSON.parse(raw) : null
}
const write = (key, value) => { if (value === null) localStorage.removeItem(key); else localStorage.setItem(key, JSON.stringify(value)); changed() }

export const useUser = () => useStored('lumiere-session')?.user
export const signIn = (session) => write('lumiere-session', session)
export const signOut = () => write('lumiere-session', null)

// The bag is { productId: quantity }. Names and prices always come from the server.
export const useBag = () => useStored('lumiere-bag') || {}
export const setInBag = (id, n) => { const bag = read('lumiere-bag') || {}; if (n > 0) bag[id] = n; else delete bag[id]; write('lumiere-bag', bag) }
export const addToBag = (id, n = 1) => setInBag(id, ((read('lumiere-bag') || {})[id] || 0) + n)
export const emptyBag = () => write('lumiere-bag', null)

// Resolves to the body, or throws an Error whose message can be shown as it is.
export async function api(path, body, method = body ? 'POST' : 'GET') {
  const demo = import.meta.env.VITE_DEMO // online demo: this browser keeps the whole shop, see visit() in demo.js
  const send = demo ? { path, method, body, saved: read('lumiere-demo') } : body
  const res = await fetch(demo ? '/api/demo' : `/api${path}`, { method: demo ? 'POST' : method, headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${read('lumiere-session')?.token}` }, body: send && JSON.stringify(send) }).catch(() => null)
  let data = await res?.json().catch(() => null)
  if (demo && data) {
    if (data.saved) write('lumiere-demo', data.saved)
    data = data.data
  }
  if (!data) throw new Error('No connection to the shop. Check your internet and try again.')
  if (res.status === 401 && path !== '/login') signOut()
  if (!res.ok) throw new Error(data.message)
  return data
}

export function useApi(path) {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const load = useCallback(() => api(path).then((d) => { setData(d); setError('') }, (e) => setError(e.message)), [path])
  useEffect(() => { load() }, [load])
  return { data, error, load }
}

export const rm = (n) => `RM ${Number(n).toLocaleString('en-MY', { minimumFractionDigits: Number.isInteger(Number(n)) ? 0 : 2, maximumFractionDigits: 2 })}`
export const day = (t) => new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
