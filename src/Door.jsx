import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api, signIn } from './store'

export default function Door({ next, join }) {
  const go = useNavigate()
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  async function submit(e) {
    e.preventDefault()
    setBusy(true); setError('')
    try {
      signIn(await api(join ? '/register' : '/login', Object.fromEntries(new FormData(e.currentTarget))))
      go(next)
    } catch (err) { setError(err.message); setBusy(false) }
  }
  return (
    <main className="product door">
      <img src="/shots/serum.webp" alt="" width="1100" height="1100" />
      <form onSubmit={submit}>
        <h1>{join ? 'Create an account' : next === '/checkout' ? 'Sign in to check out' : 'Welcome back'}</h1>
        {join && <label>Name<input name="username" autoComplete="name" required maxLength={80} /></label>}
        <label>Email<input name="email" type="email" autoComplete="email" required maxLength={190} /></label>
        <label>Password<input name="password" type="password" autoComplete={join ? 'new-password' : 'current-password'} minLength={join ? 8 : undefined} required /></label>
        <button className="button" disabled={busy}>{busy ? 'One moment' : join ? 'Create account' : 'Sign in'}</button>
        {error && <p className="error" role="alert">{error}</p>}
        <p>{join ? 'Already have one?' : 'New here?'} <Link to={join ? '/sign-in' : '/join'}>{join ? 'Sign in' : 'Create an account'}</Link></p>
      </form>
    </main>
  )
}
