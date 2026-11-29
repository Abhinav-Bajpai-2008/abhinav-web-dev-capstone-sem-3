import { useCallback, useEffect, useState } from 'react'
import { useAuth } from '../context/useAuth'
import DeliveryBurstBadge from '../components/DeliveryBurstBadge'
import { cookMenuPresets, getCurrentWeekday, getMenuItemsForDay, WEEK_DAYS } from '../data/spideyDabbaData'
import { formatCurrency, jsonOptions, readResponse, utcDateString } from '../utils/http'

const DAYS = WEEK_DAYS
const initialForm = {
  title: '',
  dietType: 'veg',
  mealSlot: 'lunch',
  pricePerMeal: '',
  monthlyBasePrice: '',
  weeklyMenu: Object.fromEntries(DAYS.map((day) => [day, ''])),
}

export default function CookDashboard() {
  const { authFetch, user } = useAuth()
  const [form, setForm] = useState(initialForm)
  const [myPlans, setMyPlans] = useState([])
  const [deliveries, setDeliveries] = useState([])
  const [loadingRoster, setLoadingRoster] = useState(true)
  const [submittingPlan, setSubmittingPlan] = useState(false)
  const [busyDelivery, setBusyDelivery] = useState('')
  const [busyPlanId, setBusyPlanId] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [burstDelivery, setBurstDelivery] = useState('')
  const [todayWeekday] = useState(getCurrentWeekday)
  const userId = user?.id

  const loadRoster = useCallback(async () => {
    try {
      const [deliveriesResponse, plansResponse] = await Promise.all([
        authFetch('/deliveries/today'),
        userId ? authFetch(`/plans?cookId=${userId}`) : Promise.resolve(null),
      ])
      const deliveriesData = await readResponse(deliveriesResponse)
      setDeliveries(deliveriesData.deliveries || [])
      if (plansResponse) {
        const plansData = await readResponse(plansResponse)
        setMyPlans(plansData.plans || [])
      }
      setError('')
    } catch (loadError) {
      setError(loadError.message)
    } finally {
      setLoadingRoster(false)
    }
  }, [authFetch, userId])

  useEffect(() => {
    // The async API request updates the roster after it settles.
    // oxlint-disable-next-line react/set-state-in-effect
    loadRoster()
  }, [loadRoster])

  function updateField(event) {
    const { name, value } = event.target
    if (name.startsWith('menu-')) {
      const day = name.slice(5)
      setForm((current) => ({
        ...current,
        weeklyMenu: { ...current.weeklyMenu, [day]: value },
      }))
      return
    }
    setForm((current) => ({ ...current, [name]: value }))
  }

  function applyPreset(presetKey) {
    const preset = cookMenuPresets[presetKey]
    setForm({ ...preset, weeklyMenu: { ...preset.weeklyMenu } })
    setNotice(`${preset.title} preset loaded. Adjust the dishes and prices before publishing.`)
    setError('')
  }

  async function handlePublish(event) {
    event.preventDefault()
    setError('')
    setNotice('')
    setSubmittingPlan(true)
    const weeklyMenu = Object.fromEntries(DAYS.map((day) => [
      day,
      form.weeklyMenu[day].split(',').map((meal) => meal.trim()).filter(Boolean),
    ]))

    try {
      const response = await authFetch('/plans', jsonOptions('POST', {
        ...form,
        pricePerMeal: Number(form.pricePerMeal),
        monthlyBasePrice: Number(form.monthlyBasePrice),
        weeklyMenu,
      }))
      const data = await readResponse(response)
      setNotice(`${data.plan.title} is now published.`)
      setForm({ ...initialForm, weeklyMenu: { ...initialForm.weeklyMenu } })
      setMyPlans((current) => [data.plan, ...current])
    } catch (publishError) {
      setError(publishError.message)
    } finally {
      setSubmittingPlan(false)
    }
  }

  async function deactivatePlan(plan) {
    setBusyPlanId(plan._id)
    setError('')
    setNotice('')
    try {
      await readResponse(await authFetch(
        `/plans/${plan._id}`,
        jsonOptions('PATCH', { isActive: false }),
      ))
      setMyPlans((current) => current.filter((item) => item._id !== plan._id))
      setNotice(`${plan.title} has been deactivated.`)
    } catch (updateError) {
      setError(updateError.message)
    } finally {
      setBusyPlanId('')
    }
  }

  async function markDelivered(delivery) {
    const key = `${delivery.subscriptionId}:${delivery.mealSlot}`
    setBusyDelivery(key)
    setError('')
    try {
      await readResponse(await authFetch(
        '/deliveries/mark',
        jsonOptions('POST', {
          subscriptionId: delivery.subscriptionId,
          mealSlot: delivery.mealSlot,
          deliveryDate: utcDateString(delivery.deliveryDate),
        }),
      ))
      setBurstDelivery(key)
      window.setTimeout(() => setBurstDelivery((current) => current === key ? '' : current), 900)
      setDeliveries((current) => current.map((item) => (
        item.subscriptionId === delivery.subscriptionId && item.mealSlot === delivery.mealSlot
          ? { ...item, status: 'delivered' }
          : item
      )))
    } catch (deliveryError) {
      setError(deliveryError.message)
    } finally {
      setBusyDelivery('')
    }
  }

  return (
    <main className="page-shell dashboard">
      <section className="dashboard-heading">
        <div>
          <span className="eyebrow">COOK DASHBOARD</span>
          <h1>Your kitchen, {user?.name?.split(' ')[0] || 'your way'}.</h1>
          <p className="muted">Share your menu and keep today's deliveries on track.</p>
        </div>
        <div className="today-chip"><span className="note-dot" /> Today's kitchen</div>
      </section>

      {error && <div className="notice notice-error" role="alert">{error}</div>}
      {notice && <div className="notice notice-success" role="status">{notice}</div>}

      <div className="cook-layout">
        <section className="content-section publish-section" id="publish">
          <div className="section-heading">
            <div><span className="eyebrow">YOUR NEXT OFFERING</span><h2>Publish monthly plan &amp; weekly menu</h2></div>
          </div>
          <form className="form-stack plan-form" onSubmit={handlePublish}>
            <label>
              Plan title
              <input name="title" value={form.title} onChange={updateField} required placeholder="e.g. Everyday comfort lunch" />
            </label>
            <div className="form-grid">
              <label>
                Diet
                <select name="dietType" value={form.dietType} onChange={updateField}>
                  <option value="veg">Vegetarian</option>
                  <option value="non-veg">Non-vegetarian</option>
                </select>
              </label>
              <label>
                Meal slot
                <select name="mealSlot" value={form.mealSlot} onChange={updateField}>
                  <option value="lunch">Lunch</option>
                  <option value="dinner">Dinner</option>
                  <option value="both">Lunch and dinner</option>
                </select>
              </label>
              <label>
                Price per meal (₹)
                <input name="pricePerMeal" type="number" min="0" step="0.01" value={form.pricePerMeal} onChange={updateField} required />
              </label>
              <label>
                Monthly base price (₹)
                <input name="monthlyBasePrice" type="number" min="0" step="0.01" value={form.monthlyBasePrice} onChange={updateField} required />
              </label>
            </div>
            <div className="quick-fill-presets">
              <span>START WITH A HOMESTYLE MENU</span>
              <button type="button" className="button button-quiet button-small" onClick={() => applyPreset('veg')}>Load veg preset</button>
              <button type="button" className="button button-quiet button-small" onClick={() => applyPreset('nonVeg')}>Load non-veg preset</button>
            </div>
            <div className="menu-fields">
              <div><strong>Weekly menu</strong><span>Separate dishes with commas.</span></div>
              {DAYS.map((day) => (
                <label key={day} className="menu-day-input">
                  <span>{day}</span>
                  <input
                    name={`menu-${day}`}
                    value={form.weeklyMenu[day]}
                    onChange={updateField}
                    placeholder="Dal, rice, seasonal sabzi"
                  />
                </label>
              ))}
            </div>
            <button className="button button-full" type="submit" disabled={submittingPlan}>
              {submittingPlan ? 'Publishing…' : 'Publish plan'}
            </button>
          </form>
        </section>

        <section className="content-section roster-section" id="roster">
          <div className="section-heading">
            <div><span className="eyebrow">ON THE MOVE TODAY</span><h2>Delivery roster</h2></div>
            <button
              className="button button-quiet button-small"
              type="button"
              onClick={() => { setLoadingRoster(true); loadRoster() }}
              disabled={loadingRoster}
            >
              Refresh
            </button>
          </div>
          {loadingRoster ? <p className="loading">Loading today's roster…</p> : (
            deliveries.length ? (
              <div className="roster-list">
                {deliveries.map((delivery) => {
                  const key = `${delivery.subscriptionId}:${delivery.mealSlot}`
                  const done = delivery.status === 'delivered'
                  return (
                    <article className={`roster-card ${done ? 'roster-card-delivered' : ''}`} key={key}>
                      <div className="roster-time">{delivery.mealSlot === 'lunch' ? 'L' : 'D'}</div>
                      <div className="roster-info">
                        <strong>{delivery.customer?.name || 'Customer'}</strong>
                        <span>{delivery.plan?.title} · <span className="capitalize">{delivery.mealSlot}</span></span>
                        {delivery.customer?.address && <small>{delivery.customer.address}</small>}
                        <small className="roster-dish">
                          {todayWeekday}’s dabba: {getMenuItemsForDay(delivery.plan, todayWeekday).join(' · ') || 'No menu items listed for today.'}
                        </small>
                      </div>
                      {done && burstDelivery === key && <DeliveryBurstBadge />}
                      <button
                        className={`button button-small ${done ? 'button-done' : 'button-outline'}`}
                        type="button"
                        disabled={done || busyDelivery === key}
                        onClick={() => markDelivered(delivery)}
                      >
                        {done ? 'Delivered' : busyDelivery === key ? 'Saving…' : 'Mark delivered'}
                      </button>
                    </article>
                  )
                })}
              </div>
            ) : <div className="empty-state"><h3>No deliveries scheduled</h3><p>Your active subscriptions will appear here each day.</p></div>
          )}
        </section>
      </div>

      {myPlans.length > 0 && (
        <section className="content-section" id="my-plans">
          <div className="section-heading">
            <div><span className="eyebrow">ACTIVE OFFERINGS</span><h2>Your published plans</h2></div>
            <span className="section-count">{myPlans.length} active</span>
          </div>
          <div className="roster-list">
            {myPlans.map((plan) => (
              <article className="roster-card" key={plan._id}>
                <div className="roster-time">{plan.dietType === 'veg' ? 'V' : 'NV'}</div>
                <div className="roster-info">
                  <strong>{plan.title}</strong>
                  <span>
                    <span className="capitalize">{plan.mealSlot}</span> · {formatCurrency(plan.pricePerMeal)} / meal · {formatCurrency(plan.monthlyBasePrice)} / month
                  </span>
                  <small className="roster-dish">
                    {todayWeekday}’s dabba: {getMenuItemsForDay(plan, todayWeekday).join(' · ') || 'No menu items listed for today.'}
                  </small>
                </div>
                <button
                  className="button button-quiet button-small"
                  type="button"
                  disabled={busyPlanId === plan._id}
                  onClick={() => deactivatePlan(plan)}
                >
                  {busyPlanId === plan._id ? 'Updating…' : 'Deactivate'}
                </button>
              </article>
            ))}
          </div>
        </section>
      )}
    </main>
  )
}
