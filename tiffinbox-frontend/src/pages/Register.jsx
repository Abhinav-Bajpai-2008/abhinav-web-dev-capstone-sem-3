import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import TiffinHeroAnimation from '../components/TiffinHeroAnimation'

const initialForm = {
  name: '',
  email: '',
  password: '',
  role: 'customer',
  phone: '',
  address: '',
}

export default function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState(initialForm)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  function updateField(event) {
    setForm({ ...form, [event.target.name]: event.target.value })
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      await register(form)
      navigate('/login', {
        replace: true,
        state: { message: 'Your account is ready. Log in to continue.' },
      })
    } catch (registrationError) {
      setError(registrationError.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="auth-split">
      <section className="auth-showcase">
        <TiffinHeroAnimation statusText="Hot, home-cooked 3-tier dabbas on the daily route!" />
        <div className="showcase-copy">
          <span className="eyebrow">SPIDEYDABBA / OPEN ACCOUNT</span>
          <h1>HOMESTYLE TIFFINS.<br /><em>HERO-SPEED DELIVERY.</em></h1>
          <div className="highlight-grid">
            <span>ZERO-CHARGE PAUSED DAYS</span>
            <span>DAILY FRESH DABBAS</span>
            <span>TRANSPARENT MONTHLY BILLING</span>
          </div>
        </div>
      </section>
      <section className="auth-card auth-card-wide">
        <div className="auth-card-kicker">NEW ACCOUNT / 01</div>
        <h1>Choose your mission.</h1>
        <p className="muted">Create an account to find or share home-cooked meals.</p>
        {error && <div className="notice notice-error" role="alert">{error}</div>}
        <form className="form-stack" onSubmit={handleSubmit}>
          <div className="form-grid">
            <label>Full name<input name="name" autoComplete="name" required value={form.name} onChange={updateField} /></label>
            <label>I want to<select name="role" value={form.role} onChange={updateField}><option value="customer">Order home-cooked meals</option><option value="cook">Cook &amp; deliver meals</option></select></label>
            <label>Email address<input name="email" type="email" autoComplete="email" required value={form.email} onChange={updateField} /></label>
            <label>Phone number<input name="phone" type="tel" autoComplete="tel" value={form.phone} onChange={updateField} /></label>
            <label className="form-span">Password<input name="password" type="password" autoComplete="new-password" minLength="8" required value={form.password} onChange={updateField} /></label>
            <label className="form-span">Address<textarea name="address" autoComplete="street-address" rows="2" value={form.address} onChange={updateField} /></label>
          </div>
          <button className="button button-full submit-shimmer" type="submit" disabled={submitting}>{submitting ? 'Creating account…' : 'CREATE ACCOUNT'}<span aria-hidden="true">→</span></button>
        </form>
        <p className="auth-switch">Already have an account? <Link to="/login">Log in</Link></p>
      </section>
    </main>
  )
}
