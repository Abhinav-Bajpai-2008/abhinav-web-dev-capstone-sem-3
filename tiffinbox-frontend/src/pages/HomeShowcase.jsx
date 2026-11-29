import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import {
  getCurrentWeekday,
  getDailyTiffinTiers,
  getMenuItemsForDay,
  getTiffinTiers,
  sampleMealPlans,
  WEEK_DAYS,
} from '../data/mealPlansData'
import { formatCurrency, jsonOptions, readResponse } from '../utils/http'
import './HomeShowcase.css'

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api').replace(/\/+$/, '')
const CURRENT_YEAR = new Date().getFullYear()
const workflows = [
  {
    key: 'diet',
    number: '02',
    title: 'VEG / NON-VEG',
    description: 'A plan for the way you actually eat.',
    detail: 'Browse home kitchens by diet, meal slot and weekly menu. Every plan shows its per-meal rate before you subscribe.',
  },
  {
    key: 'pause',
    number: '03',
    title: 'PAUSE & SKIP',
    description: 'Life changes. Your meal plan can too.',
    detail: 'Tap any upcoming subscription day to pause it. Paused days are excluded from the delivery roster.',
  },
  {
    key: 'roster',
    number: '04',
    title: 'DAILY ROSTER',
    description: 'One checklist from kitchen to doorstep.',
    detail: 'Cooks see eligible deliveries for today, confirm each handoff and keep their route focused.',
  },
]

function StarSeal({ className = '' }) {
  return (
    <span className={`star-seal ${className}`} aria-hidden="true">
      <svg viewBox="0 0 100 100">
        <path d="M50 2 58 34 83 11 68 41 99 39 72 54 96 74 65 67 72 98 52 73 34 98 37 67 7 78 29 55 1 40 33 41 18 12 43 34Z" />
        <circle cx="50" cy="50" r="10" />
      </svg>
    </span>
  )
}

function TiffinArt({ className = '' }) {
  const [imageError, setImageError] = useState(false)

  return (
    <div className={`showcase-tiffin-art ${className}`} aria-label="Illustration of a SpideyDabba tiffin courier">
      <div className="radar-ring radar-ring-one" />
      <div className="radar-ring radar-ring-two" />
      <div className="radar-ring radar-ring-three" />
      <span className="radar-cross radar-cross-one" />
      <span className="radar-cross radar-cross-two" />
      <div className="art-route-line" />
      <div className="art-location art-location-one"><i />KITCHEN</div>
      <div className="art-location art-location-two"><i />DOORSTEP</div>
      {!imageError ? (
        <img
          className="courier-photo"
          src="/images/spiderman-lego.png"
          alt="SpideyDabba LEGO courier carrying a three-tier steel tiffin"
          onError={() => setImageError(true)}
        />
      ) : (
        <svg className="courier-illustration" viewBox="0 0 360 390" role="img" aria-label="Street courier carrying a three-tier steel tiffin">
          <ellipse cx="176" cy="357" rx="111" ry="15" fill="#111" opacity=".14" />
          <path d="M226 130c48 12 77 56 73 108l-14 87-50-8 9-79-61-14z" fill="#111" />
          <path d="m223 149 55 28-15 76-69-27z" fill="#E4311A" />
          <path d="m263 176 28 20-12 22-29-14z" fill="#F5F4F0" />
          <path d="M135 170c-38 20-57 71-50 120l16 67h91l-6-88 44-53-24-49z" fill="#22211F" />
          <path d="m126 190 51-19 35 24-10 85-65 5-23-46z" fill="#E4311A" />
          <path d="m141 213 57-1-3 15-48 5z" fill="#F5F4F0" />
          <path d="m151 282-46 17-44 39 14 17 70-22 28-31z" fill="#F5F4F0" />
          <path d="m207 284 40 38 38 3 2 18-56 12-55-41z" fill="#E4311A" />
          <path d="m104 343-44-5-13 18 23 14h83l8-18-20-10zM232 333l47-8 20 12-12 19h-81l-17-12 12-12z" fill="#111" />
          <path d="M135 142c-17-27-6-65 24-79 32-15 71 1 75 37l-4 42-27 31-53-3z" fill="#E4311A" />
          <path d="M137 123c-4-27 12-49 37-54 21-4 42 7 48 27l-10 30-28 15-39-5z" fill="#F5F4F0" />
          <path d="M144 119c12-10 24-12 36-8l-6 21-30 4zM183 108c13-8 25-7 35 1l-9 23-28 1z" fill="#111" />
          <path d="M139 92c-8-29 12-55 43-59 31-5 59 16 54 48-21-3-37-15-47-31-10 21-27 34-50 42z" fill="#111" />
          <path d="M129 103c-16 9-21 25-13 40M236 97c17 3 23 17 17 32" fill="none" stroke="#E4311A" strokeWidth="7" strokeLinecap="round" />
          <path d="m121 132-9 2m132-6 11 3" stroke="#111" strokeWidth="5" strokeLinecap="round" />
          <path d="m99 198-31 45 14 12 47-42M219 194l36 30" fill="none" stroke="#F5F4F0" strokeWidth="15" strokeLinecap="round" />
          <path d="m94 220 42-15" stroke="#111" strokeWidth="7" strokeLinecap="round" />
          <g transform="translate(24 234)">
            <path d="M23 18V8c0-15 32-15 32 0v10" fill="none" stroke="#73736F" strokeWidth="7" />
            <rect x="7" y="18" width="65" height="31" rx="8" fill="#E8E9E6" stroke="#777A77" strokeWidth="3" />
            <rect x="7" y="51" width="65" height="31" rx="8" fill="#BFC2BE" stroke="#777A77" strokeWidth="3" />
            <rect x="7" y="84" width="65" height="31" rx="8" fill="#E8E9E6" stroke="#777A77" strokeWidth="3" />
            <path d="M16 28h47M16 61h47M16 94h47" stroke="#fff" strokeWidth="3" opacity=".8" />
            <path d="M19 11c-8-10 7-14 2-23m21 23c-9-10 8-15 2-24m15 24c-7-8 5-12 2-19" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" className="courier-steam" />
          </g>
          <path d="M264 146c20-31 38-42 68-47" fill="none" stroke="#E4311A" strokeWidth="3" strokeDasharray="5 7" className="courier-web" />
        </svg>
      )}
      <span className="art-coordinate">ROUTE 07 / FRESH DAILY</span>
    </div>
  )
}

function RippleCanvas({ mode, intensity, paused }) {
  const canvasRef = useRef(null)
  const pointerRef = useRef({ x: 0.5, y: 0.5, active: false, pulse: 0.15 })

  useEffect(() => {
    const canvas = canvasRef.current
    const context = canvas?.getContext('2d')
    if (!canvas || !context) return undefined

    let frameId
    let width = 0
    let height = 0
    const resize = () => {
      const bounds = canvas.getBoundingClientRect()
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 2)
      width = bounds.width
      height = bounds.height
      canvas.width = width * pixelRatio
      canvas.height = height * pixelRatio
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0)
    }

    const handlePointer = (event) => {
      const bounds = canvas.getBoundingClientRect()
      pointerRef.current.x = (event.clientX - bounds.left) / bounds.width
      pointerRef.current.y = (event.clientY - bounds.top) / bounds.height
      pointerRef.current.active = true
    }
    const handleClick = (event) => {
      handlePointer(event)
      pointerRef.current.pulse = 1
    }
    const clearPointer = () => { pointerRef.current.active = false }
    const observer = new ResizeObserver(resize)
    observer.observe(canvas)
    resize()
    canvas.addEventListener('pointermove', handlePointer)
    canvas.addEventListener('pointerdown', handleClick)
    canvas.addEventListener('pointerleave', clearPointer)

    let tick = 0
    const draw = () => {
      tick += paused ? 0 : 0.01
      context.clearRect(0, 0, width, height)
      context.fillStyle = '#111111'
      context.fillRect(0, 0, width, height)
      const pointer = pointerRef.current
      const centerX = pointer.active ? pointer.x * width : width * (0.53 + Math.sin(tick) * 0.04)
      const centerY = pointer.active ? pointer.y * height : height * 0.48
      const nodes = Math.round(13 + intensity * 0.38)
      const accent = mode === 'Pause Day' ? '#E4311A' : mode === 'Deliver Meal' ? '#F5F4F0' : '#D9A38F'
      const pulse = pointer.pulse

      for (let index = 0; index < nodes; index += 1) {
        const angle = (Math.PI * 2 * index) / nodes + tick * (paused ? 0.1 : 0.35)
        const radius = 30 + ((index * 37) % Math.max(width * 0.42, 80)) + Math.sin(tick * 3 + index) * 11
        const x = centerX + Math.cos(angle) * radius
        const y = centerY + Math.sin(angle) * radius * 0.56
        const size = 1.4 + (index % 3) * 0.7
        context.beginPath()
        context.arc(x, y, size, 0, Math.PI * 2)
        context.fillStyle = `${accent}${index % 4 === 0 ? 'CC' : '72'}`
        context.fill()
        if (index % 3 === 0) {
          context.beginPath()
          context.moveTo(centerX, centerY)
          context.lineTo(x, y)
          context.strokeStyle = `${accent}25`
          context.lineWidth = 0.7
          context.stroke()
        }
      }

      context.beginPath()
      context.arc(centerX, centerY, 20 + pulse * 34, 0, Math.PI * 2)
      context.strokeStyle = `${accent}${Math.round(22 + pulse * 48).toString(16).padStart(2, '0')}`
      context.lineWidth = 1
      context.stroke()
      pointer.pulse = Math.max(0, pulse - 0.008)
      if (!paused) frameId = requestAnimationFrame(draw)
    }
    draw()

    return () => {
      cancelAnimationFrame(frameId)
      observer.disconnect()
      canvas.removeEventListener('pointermove', handlePointer)
      canvas.removeEventListener('pointerdown', handleClick)
      canvas.removeEventListener('pointerleave', clearPointer)
    }
  }, [intensity, mode, paused])

  return <canvas className="ripple-canvas" ref={canvasRef} aria-label="Interactive schedule ripple canvas" />
}

export default function HomeShowcase() {
  const { user, authFetch } = useAuth()
  const navigate = useNavigate()
  const [plans, setPlans] = useState([])
  const [menuDay, setMenuDay] = useState(getCurrentWeekday)
  const [dietFilter, setDietFilter] = useState('all')
  const [selected, setSelected] = useState(null)
  const [mode, setMode] = useState('Pause Day')
  const [intensity, setIntensity] = useState(20)
  const [pausedMotion, setPausedMotion] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [subscribing, setSubscribing] = useState(false)

  useEffect(() => {
    let active = true
    fetch(`${API_BASE_URL}/plans`)
      .then(readResponse)
      .then((data) => { if (active) setPlans(data.plans || []) })
      .catch((loadError) => { if (active) setError(loadError.message) })
    return () => { active = false }
  }, [])

  const averageRate = useMemo(() => {
    const ratePlans = plans.length ? plans : sampleMealPlans
    return Math.round(ratePlans.reduce((sum, plan) => sum + plan.pricePerMeal, 0) / ratePlans.length)
  }, [plans])
  const displayPlans = plans.length ? plans : sampleMealPlans
  const menuPreviewPlans = [...plans, ...sampleMealPlans].filter((plan) => (
    dietFilter === 'all' || plan.dietType === dietFilter
  ))
  const mealDays = Math.min(31, Math.max(1, intensity))
  const skippedDays = 30 - mealDays
  const estimatedBill = mealDays * averageRate
  const dashboardPath = { customer: '/customer', cook: '/cook', admin: '/admin' }[user?.role]

  const openWorkflow = (workflow) => setSelected(workflow)
  const openPlan = (plan) => {
    setMessage('')
    setSelected({ ...plan, type: 'plan' })
  }

  const subscribe = useCallback(async (plan) => {
    if (plan.isSample) {
      setError('')
      setMessage('This sample menu is a preview. A cook must publish it before you can subscribe.')
      return
    }
    if (user?.role !== 'customer') {
      navigate('/register')
      return
    }
    setSubscribing(true)
    setError('')
    try {
      await readResponse(await authFetch('/subscriptions', jsonOptions('POST', { planId: plan._id })))
      setMessage(`${plan.title} added to your subscriptions.`)
      setSelected(null)
      navigate('/customer#subscriptions')
    } catch (subscribeError) {
      setError(subscribeError.message)
    } finally {
      setSubscribing(false)
    }
  }, [authFetch, navigate, user])

  return (
    <main className="showcase-page">
      <section className="showcase-hero" id="top">
        <div className="showcase-hero-copy">
          <p className="section-index">HOME SERVICE / EST. DAILY</p>
          <h1>HOT DABBAS.<br /><span>ZERO WASTED<br />DAYS.</span></h1>
          <p className="hero-deck">Three tiers of hot, home-cooked goodness. Explore the weekly menu, skip a day when life gets busy, and pay only for meals delivered.</p>
          <Link className="editorial-link" to={user ? dashboardPath || '/login' : '/register'}>EXPLORE PLANS <span>↗</span></Link>
          <div className="hero-food-badges">
            <span>3-TIER STEEL DABBA</span>
            <span>FRESH WEEKLY MENUS</span>
            <span>SKIP A DAY · PAY ₹0</span>
          </div>
          <div className="hero-meta"><span>01 — 06</span><i /> HOT FROM HOME KITCHENS</div>
          <StarSeal className="hero-seal" />
        </div>
        <div className="showcase-hero-visual">
          <span className="visual-label visual-label-top">HOT TIFFIN ROUTE / 07:30</span>
          <TiffinArt />
          <span className="visual-label visual-label-bottom">3-TIER STEEL · HOME-COOKED · DELIVERED FRESH</span>
        </div>
        <span className="hero-side-note">A BETTER KIND OF ROUTINE</span>
      </section>

      <section className="statement-band" id="pause">
        <div className="statement-copy">
          <p className="section-index">01 / A ROUTINE THAT MOVES WITH YOU</p>
          <h2>Home kitchens don't stand still.<br />Neither should your <em>routine.</em></h2>
        </div>
        <div className="statement-aside">
          <p>Subscribe to a cook who gets your table. Pause a day when plans change. Your monthly bill follows the meals that make it to your door.</p>
          <a className="round-arrow" href="#plans" aria-label="Explore plans">↘</a>
        </div>
        <div className="number-strip">
          <article><span>01 / ANY DAY</span><h3>Skip any day.</h3><p>Pause an upcoming date from your calendar. No meal, no charge.</p></article>
          <article><span>02 / EVERY DELIVERY</span><h3>Pay per delivered meal.</h3><p>Monthly totals come from confirmed delivery logs.</p></article>
          <article><span>03 / EVERY WEEK</span><h3>Fresh weekly menus.</h3><p>See Monday through Sunday before you choose a kitchen.</p></article>
        </div>
      </section>

      <section className="kitchen-menu-band" id="kitchen-menu">
        <div className="section-title-row">
          <div>
            <p className="section-index">TODAY’S KITCHEN / HOT OFF THE TAWA</p>
            <h2>WHAT’S IN YOUR <em>DABBA?</em></h2>
          </div>
          <span className="title-side-note">PICK A DAY<br />PEEK INSIDE</span>
        </div>
        <div className="menu-preview-controls">
          <div className="menu-day-tabs" role="group" aria-label="Select menu day">
            {WEEK_DAYS.map((day) => (
              <button
                type="button"
                key={day}
                className={menuDay === day ? 'menu-day-active' : ''}
                aria-pressed={menuDay === day}
                onClick={() => setMenuDay(day)}
              >
                {day.slice(0, 3).toUpperCase()}
              </button>
            ))}
          </div>
          <div className="menu-diet-tabs" role="group" aria-label="Filter menus by diet">
            {[['all', 'All'], ['veg', 'Veg'], ['non-veg', 'Non-Veg']].map(([value, label]) => (
              <button
                type="button"
                key={value}
                className={dietFilter === value ? 'menu-diet-active' : ''}
                aria-pressed={dietFilter === value}
                onClick={() => setDietFilter(value)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
        {!plans.length && <p className="sample-menu-note">Showing sample menus while cooks publish live plans.</p>}
        <div className="kitchen-menu-grid">
          {menuPreviewPlans.map((plan) => (
            <button
              type="button"
              className="kitchen-menu-card"
              key={plan._id}
              onClick={() => openPlan(plan)}
            >
              <span className={`kitchen-diet-label ${plan.dietType === 'veg' ? 'diet-veg' : 'diet-nonveg'}`}>
                {plan.isSample ? 'SAMPLE · ' : ''}{plan.dietType === 'veg' ? 'VEG' : 'NON-VEG'} · {plan.mealSlot === 'both' ? 'LUNCH + DINNER' : plan.mealSlot.toUpperCase()}
              </span>
              <strong>{plan.title}</strong>
              <span className="kitchen-cook-name">{plan.cookId?.name || 'A LOCAL HOME COOK'}</span>
              <span className="kitchen-menu-tiers">
                {getDailyTiffinTiers(plan, menuDay).map((tier) => (
                  <span key={tier.tier}>
                    <b>TIER {tier.tier}</b>
                    <i>{(tier.items.length ? tier.items : ['Menu to be announced']).join(' · ')}</i>
                  </span>
                ))}
              </span>
              <span className="kitchen-menu-price">{formatCurrency(plan.pricePerMeal)} / MEAL · OPEN DABBA ↗</span>
            </button>
          ))}
          {!menuPreviewPlans.length && <p className="empty-table">No {dietFilter} menus for this day yet.</p>}
        </div>
      </section>

      <section className="plans-band" id="plans">
        <div className="section-title-row">
          <div><p className="section-index">02 / MENUS, METHODS &amp; LITTLE FREEDOMS</p><h2>ONE KITCHEN.<br />A THOUSAND <em>MEALS.</em></h2></div>
          <span className="title-side-note">SCROLL THE MENU<br />FIND YOUR EVERYDAY</span>
        </div>
        {error && <div className="showcase-error" role="alert">{error}</div>}
        {message && <div className="showcase-message" role="status">{message}</div>}
        <div className="editorial-card-grid">
          {displayPlans.slice(0, 4).map((plan, index) => (
            <button className={`editorial-card meal-card ${index === 0 ? 'meal-card-featured' : ''}`} key={plan._id} onClick={() => openPlan(plan)}>
              <span className="card-kicker">{plan.isSample ? 'SAMPLE MENU / ' : ''}{plan.dietType === 'veg' ? 'VEG KITCHEN' : 'NON-VEG KITCHEN'} / {plan.mealSlot.toUpperCase()}</span>
              <span className="meal-card-title">{plan.title}</span>
              <span className="meal-card-meta">{plan.cookId?.name || 'A LOCAL HOME COOK'} <b>{formatCurrency(plan.pricePerMeal)} / MEAL</b></span>
              <span className="card-open">OPEN MENU ↗</span>
            </button>
          ))}
          {workflows.slice(0, 2).map((workflow) => (
            <button className="editorial-card workflow-card" key={workflow.key} onClick={() => openWorkflow(workflow)}>
              <span className="card-kicker">SPIDEYDABBA / {workflow.number}</span>
              <span className="workflow-card-title">{workflow.title}</span>
              <span className="workflow-card-copy">{workflow.description}</span>
              <span className="card-open">SEE HOW ↗</span>
            </button>
          ))}
          <button className="editorial-card crimson-card" onClick={() => openWorkflow({ key: 'zero', title: 'PAUSED = ₹0.', detail: 'A paused day is excluded from delivery and billing. Your monthly total is calculated only from delivered entries.' })}>
            <span className="card-kicker">A SIMPLE PROMISE / 05</span>
            <span className="crimson-card-title">PAUSED<br />= ₹0.</span>
            <span className="crimson-card-copy">A skipped day should stay that way on your bill.</span>
            <span className="card-open">THE DETAILS ↗</span>
          </button>
          {workflows.slice(2).map((workflow) => (
            <button className="editorial-card workflow-card" key={workflow.key} onClick={() => openWorkflow(workflow)}>
              <span className="card-kicker">SPIDEYDABBA / {workflow.number}</span>
              <span className="workflow-card-title">{workflow.title}</span>
              <span className="workflow-card-copy">{workflow.description}</span>
              <span className="card-open">SEE HOW ↗</span>
            </button>
          ))}
        </div>
      </section>

      <section className="ripple-band" id="lab">
        <div className="ripple-controls">
          <p className="section-index">03 / A SMALL EXPERIMENT IN BETTER ROUTINES</p>
          <h2>MAKE YOUR<br />OWN <em>SCHEDULE.</em></h2>
          <p>Move the dial. Skip a day. See the rhythm change.</p>
          <div className="ripple-modes" role="group" aria-label="Schedule mode">
            {['Pause Day', 'Deliver Meal', 'Monthly Bill'].map((item) => (
              <button type="button" className={mode === item ? 'mode-active' : ''} key={item} onClick={() => setMode(item)}>{item}</button>
            ))}
          </div>
          <label className="intensity-control">
            <span>INTENSITY / MEAL DAYS <b>{mealDays} DAYS</b></span>
            <input type="range" min="1" max="30" value={intensity} onChange={(event) => setIntensity(Number(event.target.value))} />
          </label>
          <button className={`motion-toggle ${pausedMotion ? 'toggle-on' : ''}`} type="button" aria-pressed={pausedMotion} onClick={() => setPausedMotion(!pausedMotion)}>
            <span className="toggle-track"><i /></span>{pausedMotion ? 'MOTION PAUSED' : 'PAUSE MOTION'}
          </button>
        </div>
        <div className="ripple-panel">
          <div className="ripple-panel-top"><span>TIFFIN RIPPLE LAB</span><span>LIVE SIMULATION / 01</span></div>
          <RippleCanvas mode={mode} intensity={intensity} paused={pausedMotion} />
          <div className="ripple-stats">
            <span><small>DELIVERY DAYS</small><b>{mealDays}</b></span>
            <span><small>SKIPPED DAYS</small><b>{skippedDays}</b></span>
            <span><small>EST. BILL</small><b>{formatCurrency(estimatedBill)}</b></span>
          </div>
        </div>
      </section>

      <section className="freedom-band" id="delivery">
        <div className="freedom-art"><TiffinArt className="freedom-tiffin-art" /></div>
        <div className="freedom-copy">
          <p className="section-index">04 / A LITTLE PLANNING</p>
          <h2>A LITTLE PLANNING.<br />A LOT OF <em>FREEDOM.</em></h2>
          <p>Good food, a flexible calendar and a clear receipt. Your kitchen routine, with room to be human.</p>
          <Link className="editorial-link" to={user ? dashboardPath || '/login' : '/register'}>TAKE IT FROM HERE <span>↗</span></Link>
          <StarSeal className="freedom-seal" />
        </div>
      </section>

      <section className="hungry-band">
        <p>05 / YOUR TABLE IS WAITING</p>
        <h2>GOT A <strong>HUNGRY CREW?</strong></h2>
        <Link className="hungry-arrow" to={user ? dashboardPath || '/login' : '/register'} aria-label="Get started">↗</Link>
      </section>

      <footer className="showcase-footer">
        <div className="footer-wordmark">SPIDEYDABBA<span>®</span></div>
        <div className="footer-bottom">
          <span>HOME FOOD. BETTER ROUTINES. ZERO WASTE.</span>
          <nav aria-label="Footer navigation">
            <a href="#plans">PLANS &amp; MENU</a>
            <a href="#pause">PAUSE &amp; BILL</a>
            <a href="#lab">DELIVERY LAB</a>
            <Link to="/cook">COOK PORTAL</Link>
          </nav>
          <span>© {CURRENT_YEAR} SPIDEYDABBA / MADE FOR EVERYDAY</span>
        </div>
      </footer>

      {selected && (
        <div className="detail-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelected(null) }}>
          <section className="detail-panel" role="dialog" aria-modal="true" aria-labelledby="detail-title">
            <button className="detail-close" type="button" onClick={() => setSelected(null)} aria-label="Close details">×</button>
            <p className="section-index">{selected.type === 'plan' ? `${selected.dietType.toUpperCase()} / ${selected.mealSlot.toUpperCase()}` : 'SPIDEYDABBA / FIELD NOTE'}</p>
            <h2 id="detail-title">{selected.title}</h2>
            {selected.type === 'plan' ? (
              <>
                <p className="detail-rate">{formatCurrency(selected.pricePerMeal)} <small>PER MEAL</small></p>
                <p className="detail-copy">Cooked by {selected.cookId?.name || 'a local home cook'}. {selected.spiceLevel && `${selected.spiceLevel}. `}{selected.tags?.join(' · ')}</p>
                {selected.isSample && <p className="sample-menu-note">Sample menu preview — a cook must publish this tiffin before subscriptions can be created.</p>}
                {selected.isSample && message && <div className="showcase-message" role="status">{message}</div>}
                <div className="detail-tiers">
                  {getTiffinTiers(selected, menuDay).map((tier) => (
                    <div key={tier.tier}>
                      <span>TIER {tier.tier} / {tier.title}</span>
                      <strong>{tier.items.join(' · ')}</strong>
                    </div>
                  ))}
                </div>
                <div className="detail-menu">
                  {WEEK_DAYS.map((day) => (
                    <div key={day}><span>{day.slice(0, 3).toUpperCase()}</span><b>{getMenuItemsForDay(selected, day).join(', ') || 'Menu to be announced'}</b></div>
                  ))}
                </div>
                <button className="detail-action" type="button" disabled={subscribing} onClick={() => subscribe(selected)}>
                  {subscribing ? 'ADDING TIFFIN…' : selected.isSample ? 'SUBSCRIBE TO THIS TIFFIN ↗' : user?.role === 'customer' ? 'SUBSCRIBE TO THIS TIFFIN ↗' : 'CREATE AN ACCOUNT TO SUBSCRIBE ↗'}
                </button>
              </>
            ) : (
              <>
                <p className="detail-copy">{selected.detail}</p>
                <Link className="detail-action" to={user ? dashboardPath || '/login' : '/register'} onClick={() => setSelected(null)}>
                  {selected.key === 'pause' ? 'OPEN YOUR PAUSE CALENDAR ↗' : 'MAKE IT YOUR ROUTINE ↗'}
                </Link>
              </>
            )}
          </section>
        </div>
      )}
    </main>
  )
}
