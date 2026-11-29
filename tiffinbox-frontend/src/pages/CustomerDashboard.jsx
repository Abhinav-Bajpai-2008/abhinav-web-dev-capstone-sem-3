import { useCallback, useEffect, useMemo, useState } from 'react'
import PlanCard from '../components/PlanCard'
import TiffinHeroAnimation from '../components/TiffinHeroAnimation'
import { useAuth } from '../context/useAuth'
import { getMenuItemsForDay, sampleMealPlans } from '../data/spideyDabbaData'
import { formatCurrency, jsonOptions, readResponse, utcDateString } from '../utils/http'

function makeUpcomingDays(count = 14) {
  const today = new Date()
  return Array.from({ length: count }, (_, index) => {
    const date = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate() + index))
    return {
      value: utcDateString(date),
      label: new Intl.DateTimeFormat('en', { weekday: 'short', timeZone: 'UTC' }).format(date),
      day: new Intl.DateTimeFormat('en', { day: 'numeric', timeZone: 'UTC' }).format(date),
    }
  })
}

export default function CustomerDashboard() {
  const { authFetch, user } = useAuth()
  const [plans, setPlans] = useState([])
  const [subscriptions, setSubscriptions] = useState([])
  const [bill, setBill] = useState({ totalAmount: 0, deliveredMeals: 0, entries: [] })
  const [month, setMonth] = useState(() => utcDateString(new Date()).slice(0, 7))
  const [loading, setLoading] = useState(true)
  const [busyPlan, setBusyPlan] = useState('')
  const [busyDate, setBusyDate] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const upcomingDays = useMemo(() => makeUpcomingDays(), [])
  const [today] = useState(() => utcDateString(new Date()))
  const [todayWeekday] = useState(() => new Intl.DateTimeFormat('en', { weekday: 'long', timeZone: 'UTC' }).format(new Date()))
  const activeTodaySubscriptions = useMemo(() => subscriptions.filter((subscription) => {
      if (subscription.status !== 'active') return false
      const startDate = utcDateString(subscription.startDate)
      const endDate = utcDateString(subscription.endDate)
      const planIsActive = subscription.planId?.isActive !== false
      return planIsActive && startDate <= today && endDate >= today
    }), [subscriptions, today])
  const todaySubscription = activeTodaySubscriptions.find((subscription) => (
    !subscription.pausedDates?.some((date) => utcDateString(date) === today)
  )) || activeTodaySubscriptions[0]
  const todayIsSkipped = Boolean(todaySubscription?.pausedDates?.some(
    (date) => utcDateString(date) === today,
  ))
  const deliveryStatusText = todayIsSkipped
    ? 'Skipped Today — ₹0 Charged'
    : todaySubscription
      ? 'Dabba En Route Today'
      : 'No active tiffin scheduled today'
  const visiblePlans = plans.length ? plans : sampleMealPlans
  const userId = user?.id

  const loadDashboard = useCallback(async () => {
    if (!userId) return
    try {
      const [plansResponse, subscriptionsResponse, billResponse] = await Promise.all([
        authFetch('/plans'),
        authFetch('/subscriptions'),
        authFetch(`/billing/${userId}/${month.slice(0, 4)}/${month.slice(5, 7)}`),
      ])
      const [plansData, subscriptionData, billData] = await Promise.all([
        readResponse(plansResponse),
        readResponse(subscriptionsResponse),
        readResponse(billResponse),
      ])
      setPlans(plansData.plans || [])
      setSubscriptions(subscriptionData.subscriptions || [])
      setBill({
        totalAmount: billData.totalAmount || 0,
        deliveredMeals: billData.deliveredMeals || 0,
        entries: billData.entries || [],
      })
      setError('')
    } catch (loadError) {
      setError(loadError.message)
    } finally {
      setLoading(false)
    }
  }, [authFetch, month, userId])

  useEffect(() => {
    // The async API request updates the dashboard after it settles.
    // oxlint-disable-next-line react/set-state-in-effect
    loadDashboard()
  }, [loadDashboard])

  async function handleSubscribe(plan) {
    if (plan.isSample) {
      setNotice('This sample menu is for preview. A cook must publish it before you can subscribe.')
      return
    }
    setBusyPlan(plan._id)
    setError('')
    setNotice('')
    try {
      await readResponse(await authFetch('/subscriptions', jsonOptions('POST', { planId: plan._id })))
      setNotice(`${plan.title} added to your subscriptions.`)
      await loadDashboard()
    } catch (subscribeError) {
      setError(subscribeError.message)
    } finally {
      setBusyPlan('')
    }
  }

  async function togglePausedDate(subscription, date) {
    const requestKey = `${subscription._id}:${date}`
    const wasPaused = Boolean(subscription.pausedDates?.some((value) => utcDateString(value) === date))
    setBusyDate(requestKey)
    setError('')
    setNotice('')
    try {
      const data = await readResponse(await authFetch(
        `/subscriptions/${subscription._id}/pause`,
        jsonOptions('PATCH', { date }),
      ))
      if (data.subscription) {
        setSubscriptions((current) => current.map((item) => (
          item._id === subscription._id ? data.subscription : item
        )))
      }
      if (date === today) {
        setNotice(wasPaused ? 'Today’s tiffin is back on the route.' : 'Today skipped — ₹0 charged.')
      } else {
        setNotice(wasPaused ? `Resumed meals for ${date}.` : `Paused ${date} — ₹0 charged.`)
      }
    } catch (pauseError) {
      setError(pauseError.message)
    } finally {
      setBusyDate('')
    }
  }

  const skippedDays = subscriptions.reduce((count, subscription) => {
    return count + (subscription.pausedDates || []).filter((date) => {
      const pausedMonth = utcDateString(date).slice(0, 7)
      return pausedMonth === month
    }).length
  }, 0)
  const averageMealRate = bill.deliveredMeals
    ? bill.totalAmount / bill.deliveredMeals
    : subscriptions.reduce((minimum, subscription) => {
      const rate = subscription.planId?.pricePerMeal
      return typeof rate === 'number' ? Math.min(minimum, rate) : minimum
    }, Infinity) === Infinity
      ? 0
      : subscriptions.reduce((minimum, subscription) => {
        const rate = subscription.planId?.pricePerMeal
        return typeof rate === 'number' ? Math.min(minimum, rate) : minimum
      }, Infinity)

  return (
    <main className="page-shell dashboard">
      <TiffinHeroAnimation statusText={deliveryStatusText} />
      <section className="dashboard-heading">
        <div>
          <span className="eyebrow">CUSTOMER DASHBOARD</span>
          <h1>Welcome, {user?.name?.split(' ')[0] || 'there'}.</h1>
          <p className="muted">Find something delicious for your table.</p>
        </div>
        <label className="month-picker">
          Bill for
          <input
            type="month"
            value={month}
            onChange={(event) => {
              if (/^\d{4}-\d{2}$/.test(event.target.value)) setMonth(event.target.value)
            }}
          />
        </label>
      </section>

      {error && <div className="notice notice-error" role="alert">{error}</div>}
      {notice && <div className="notice notice-success" role="status">{notice}</div>}

      {todaySubscription && (
        <section className="today-tiffin-card" aria-label="Today's tiffin">
          <div>
            <span className="eyebrow">TODAY’S KITCHEN MENU / {todayWeekday.toUpperCase()}</span>
            <strong>{getMenuItemsForDay(todaySubscription.planId, todayWeekday).join(' · ') || 'Today’s menu is being prepared.'}</strong>
          </div>
          <button
            className={`button button-small ${todayIsSkipped ? 'button-outline' : ''}`}
            type="button"
            disabled={busyDate === `${todaySubscription._id}:${today}`}
            onClick={() => togglePausedDate(todaySubscription, today)}
          >
            {busyDate === `${todaySubscription._id}:${today}`
              ? 'Updating…'
              : todayIsSkipped ? 'Resume Today’s Tiffin' : 'Skip / Pause This Day'}
          </button>
        </section>
      )}

      <section className="bill-summary">
        <div>
          <span className="eyebrow">YOUR MONTHLY BILL</span>
          <strong>{formatCurrency(bill.totalAmount)}</strong>
          <span className="muted">
            {bill.deliveredMeals} delivered {bill.deliveredMeals === 1 ? 'meal' : 'meals'} × {formatCurrency(averageMealRate)} per meal = {formatCurrency(bill.totalAmount)} · {month}
          </span>
        </div>
        <div className="bill-metrics">
          <span><small>Per meal</small><strong>{formatCurrency(averageMealRate)}</strong></span>
          <span><small>Skipped</small><strong>{skippedDays} days</strong></span>
        </div>
        <span className="bill-mark" aria-hidden="true">₹</span>
      </section>

      <section className="content-section" id="plans">
        <div className="section-heading">
          <div><span className="eyebrow">FIND YOUR FAVOURITE</span><h2>Active meal plans</h2></div>
          <span className="section-count">
            {plans.length ? `${plans.length} live` : `${sampleMealPlans.length} sample menus`}
          </span>
        </div>
        {loading && !plans.length && <p className="loading">Loading live kitchens; sample menus are ready below.</p>}
        {!plans.length && <p className="sample-menu-note">Sample menus are previews only; subscriptions require a cook’s published plan.</p>}
        <div className="plan-grid">
          {visiblePlans.map((plan) => (
            <PlanCard
              key={plan._id}
              plan={plan}
              onSubscribe={handleSubscribe}
              busy={busyPlan === plan._id}
            />
          ))}
        </div>
      </section>

      <section className="content-section" id="subscriptions">
        <div className="section-heading">
          <div><span className="eyebrow">YOUR ROUTINE</span><h2>Subscriptions &amp; meal pauses</h2></div>
        </div>
        {loading ? <p className="loading">Loading subscriptions…</p> : (
          subscriptions.length ? (
            <div className="subscription-list">
              {subscriptions.map((subscription) => {
                const pausedDates = new Set((subscription.pausedDates || []).map((date) => utcDateString(date)))
                const active = subscription.status === 'active'
                return (
                  <article className="subscription-card" key={subscription._id}>
                    <div className="subscription-info">
                      <div>
                        <span className={`status-pill ${active ? 'status-active' : 'status-muted'}`}>{subscription.status}</span>
                        <h3>{subscription.planId?.title || 'Meal plan'}</h3>
                        <p className="muted">
                          {subscription.planId?.mealSlot || 'Meal plan'} · {formatCurrency(subscription.planId?.pricePerMeal || 0)} per meal
                        </p>
                        <p className="subscription-todays-menu">
                          Today’s dabba: {getMenuItemsForDay(subscription.planId, todayWeekday).join(' · ') || 'Check with your cook for today’s menu.'}
                        </p>
                      </div>
                      <span className="subscription-dates">
                        {utcDateString(subscription.startDate)} — {utcDateString(subscription.endDate)}
                      </span>
                    </div>
                    <div className="pause-calendar">
                      <div className="calendar-heading">
                        <strong>Pause an upcoming day</strong>
                        <span>Tap a date to pause or resume meals</span>
                      </div>
                      <div className="calendar-strip">
                        {upcomingDays.map((date) => {
                          const paused = pausedDates.has(date.value)
                          const requestKey = `${subscription._id}:${date.value}`
                          const inRange = date.value >= utcDateString(subscription.startDate)
                            && date.value <= utcDateString(subscription.endDate)
                          return (
                            <button
                              className={`calendar-day ${paused ? 'calendar-day-paused' : ''}`}
                              type="button"
                              key={date.value}
                              disabled={!active || !inRange || busyDate === requestKey}
                              onClick={() => togglePausedDate(subscription, date.value)}
                              aria-pressed={paused}
                              aria-label={`${date.label} ${date.day}: ${paused ? 'resume' : 'pause'} meals`}
                            >
                              <span>{date.label}</span><strong>{date.day}</strong>
                              <small>{!inRange ? 'Ended' : date.value === today ? 'Today' : paused ? 'Paused' : 'Meals on'}</small>
                            </button>
                          )
                        })}
                      </div>
                    </div>
                  </article>
                )
              })}
            </div>
          ) : <div className="empty-state"><h3>No subscriptions yet</h3><p>Choose an active plan above to get started.</p></div>
        )}
      </section>

      <section className="content-section" id="bill">
        <div className="section-heading">
          <div><span className="eyebrow">CLEAR, MEAL-BY-MEAL</span><h2>Bill details</h2></div>
          <span className="section-count">{month}</span>
        </div>
        <div className="table-card">
          {bill.entries.length ? (
            <div className="table-scroll">
              <table>
                <thead><tr><th>Date</th><th>Meal</th><th>Amount</th></tr></thead>
                <tbody>
                  {bill.entries.map((entry, index) => (
                    <tr key={`${entry.deliveryDate}-${entry.mealSlot}-${index}`}>
                      <td>{new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeZone: 'UTC' }).format(new Date(entry.deliveryDate))}</td>
                      <td className="capitalize">{entry.mealSlot}</td>
                      <td>{formatCurrency(entry.mealCost)}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot><tr><td colSpan="2">Total · {bill.deliveredMeals} meals</td><td>{formatCurrency(bill.totalAmount)}</td></tr></tfoot>
              </table>
            </div>
          ) : <p className="empty-table">No delivered meals recorded for this month.</p>}
        </div>
      </section>
    </main>
  )
}
