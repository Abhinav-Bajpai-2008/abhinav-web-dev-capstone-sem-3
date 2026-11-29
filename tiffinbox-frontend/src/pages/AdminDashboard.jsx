import { useCallback, useEffect, useState } from 'react'
import { useAuth } from '../context/useAuth'
import { formatCurrency, readResponse } from '../utils/http'

const emptyStats = {
  users: 0,
  plans: 0,
  activeSubscriptions: 0,
  deliveriesToday: 0,
  monthlyDeliveredMeals: 0,
  monthlyRevenue: 0,
}

export default function AdminDashboard() {
  const { authFetch } = useAuth()
  const [users, setUsers] = useState([])
  const [stats, setStats] = useState(emptyStats)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadOverview = useCallback(async () => {
    try {
      const [usersResponse, overviewResponse] = await Promise.all([
        authFetch('/admin/users'),
        authFetch('/admin/overview'),
      ])
      const [usersData, overviewData] = await Promise.all([
        readResponse(usersResponse),
        readResponse(overviewResponse),
      ])
      setUsers(usersData.users || [])
      setStats({ ...emptyStats, ...overviewData })
      setError('')
    } catch (loadError) {
      setError(loadError.message)
    } finally {
      setLoading(false)
    }
  }, [authFetch])

  useEffect(() => {
    // The async API request updates the overview after it settles.
    // oxlint-disable-next-line react/set-state-in-effect
    loadOverview()
  }, [loadOverview])

  return (
    <main className="page-shell dashboard">
      <section className="dashboard-heading">
        <div>
          <span className="eyebrow">PLATFORM OVERVIEW</span>
          <h1>Good morning, admin.</h1>
          <p className="muted">A clear view of your SpideyDabba community.</p>
        </div>
        <button
          className="button button-quiet button-small"
          type="button"
          onClick={() => { setLoading(true); loadOverview() }}
          disabled={loading}
        >
          Refresh data
        </button>
      </section>

      {error && <div className="notice notice-error" role="alert">{error}</div>}

      <section className="stats-grid" id="overview" aria-label="Platform statistics">
        <article className="stat-card"><span>Registered users</span><strong>{loading ? '—' : stats.users}</strong><small>Customers, cooks and admins</small></article>
        <article className="stat-card"><span>Meal plans</span><strong>{loading ? '—' : stats.plans}</strong><small>Published across the platform</small></article>
        <article className="stat-card"><span>Active subscriptions</span><strong>{loading ? '—' : stats.activeSubscriptions}</strong><small>Currently within their plan dates</small></article>
        <article className="stat-card"><span>Meals delivered today</span><strong>{loading ? '—' : stats.deliveriesToday}</strong><small>Confirmed deliveries</small></article>
        <article className="stat-card stat-card-highlight"><span>Revenue this month</span><strong>{loading ? '—' : formatCurrency(stats.monthlyRevenue)}</strong><small>{stats.monthlyDeliveredMeals} delivered meals</small></article>
      </section>

      <section className="content-section" id="users">
        <div className="section-heading">
          <div><span className="eyebrow">THE COMMUNITY</span><h2>Registered users</h2></div>
          <span className="section-count">{users.length} accounts</span>
        </div>
        <div className="table-card">
          {loading ? <p className="loading table-loading">Loading users…</p> : (
            users.length ? (
              <div className="table-scroll">
                <table>
                  <thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Role</th><th>Joined</th></tr></thead>
                  <tbody>
                    {users.map((account) => (
                      <tr key={account._id}>
                        <td>{account.name}</td>
                        <td>{account.email}</td>
                        <td>{account.phone || '—'}</td>
                        <td><span className={`role-pill role-${account.role}`}>{account.role}</span></td>
                        <td>{new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium' }).format(new Date(account.createdAt))}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : <p className="empty-table">No users have registered yet.</p>
          )}
        </div>
      </section>
    </main>
  )
}
