import { Link } from 'react-router-dom'
import { useAuth } from '../context/useAuth'

const dashboardPaths = {
  customer: '/customer',
  cook: '/cook',
  admin: '/admin',
}

export default function Unauthorized() {
  const { user } = useAuth()

  return (
    <main className="page-shell centered-page">
      <div className="denied-mark" aria-hidden="true">!</div>
      <span className="eyebrow">403 · ACCESS DENIED</span>
      <h1>This space isn't yours.</h1>
      <p className="muted">Your account doesn't have permission to view this page.</p>
      <Link className="button" to={dashboardPaths[user?.role] || '/'}>Go to my dashboard</Link>
    </main>
  )
}
