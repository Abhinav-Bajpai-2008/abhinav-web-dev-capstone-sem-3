import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import TiffinHeroAnimation from '../components/TiffinHeroAnimation'

function dashboardPath(role) {
  return { customer: '/customer', cook: '/cook', admin: '/admin' }[role] || '/'
}

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      const user = await login(form)
      const ownDashboard = dashboardPath(user.role)
      const requestedPath = location.state?.from?.pathname
      const requestedHash = location.state?.from?.hash || ''
      navigate(requestedPath === ownDashboard ? `${requestedPath}${requestedHash}` : ownDashboard, { replace: true })
    } catch (loginError) {
      setError(loginError.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="auth-split">
      <section className="auth-showcase">
        <TiffinHeroAnimation statusText="Hot, home-cooked 3-tier dabbas on the daily route!" />
        <div className="showcase-copy">
          <span className="eyebrow">SPIDEYDABBA / MEMBER ACCESS</span>
          <h1>HOMESTYLE TIFFINS.<br /><em>HERO-SPEED DELIVERY.</em></h1>
          <div className="highlight-grid">
            <span>ZERO-CHARGE PAUSED DAYS</span>
            <span>DAILY FRESH DABBAS</span>
            <span>TRANSPARENT MONTHLY BILLING</span>
          </div>
        </div>
      </section>
      <section className="auth-card">
        <div className="auth-card-kicker">WELCOME BACK / 01</div>
        <h1>Access your route.</h1>
        <p className="muted">Log in to manage plans, skips and deliveries.</p>
        {location.state?.message && <div className="notice notice-success">{location.state.message}</div>}
        {error && <div className="notice notice-error" role="alert">{error}</div>}
        <form className="form-stack" onSubmit={handleSubmit}>
          <label>Email address<input type="email" autoComplete="email" required value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} placeholder="you@example.com" /></label>
          <label>Password<input type="password" autoComplete="current-password" required value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} placeholder="Your password" /></label>
          <button className="button button-full submit-shimmer" type="submit" disabled={submitting}>{submitting ? 'Authenticating…' : 'ENTER THE DASHBOARD'}<span aria-hidden="true">→</span></button>
        </form>
        <p className="auth-switch">New to SpideyDabba? <Link to="/register">Create an account</Link></p>
      </section>
    </main>
  )
}
