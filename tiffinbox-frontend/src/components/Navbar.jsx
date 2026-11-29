import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import './Navbar.css'

const dashboardPaths = {
  customer: '/customer',
  cook: '/cook',
  admin: '/admin',
}

export default function Navbar() {
  const { user, loading, logout } = useAuth()
  const [error, setError] = useState('')
  const navigate = useNavigate()
  const { pathname, hash } = useLocation()
  const nextPath = dashboardPaths[user?.role]

  const navClass = (targetPath, targetHash) => (
    pathname === targetPath && hash === targetHash ? 'active' : ''
  )

  async function handleLogout() {
    setError('')
    try {
      await logout()
      navigate('/')
    } catch (logoutError) {
      setError(logoutError.message)
    }
  }

  return (
    <header className="site-header">
      <div className="nav-wrap">
        <Link className="brand" to="/" aria-label="SpideyDabba home">
          <span className="brand-mark" aria-hidden="true">✳</span>
          <span className="brand-word">SPIDEYDABBA<span>.</span></span>
        </Link>
        <nav className="main-nav" aria-label="Main navigation">
          <Link className={navClass('/', '#plans')} to="/#plans">Plans &amp; Menu</Link>
          <Link
            className={user?.role === 'customer' ? navClass('/customer', '#bill') : navClass('/', '#pause')}
            to={user?.role === 'customer' ? '/customer#bill' : '/#pause'}
          >
            Pause &amp; Bill
          </Link>
          <Link className={navClass('/', '#lab')} to="/#lab">Delivery Lab</Link>
          {user?.role === 'cook' && <Link className={navClass('/cook', '#roster')} to="/cook#roster">Cook Roster</Link>}
          {user?.role === 'admin' && <Link className={navClass('/admin', '#overview')} to="/admin#overview">Admin</Link>}
        </nav>
        <div className="nav-actions">
          {user ? (
            <>
              <span className="user-role">{user.role}</span>
              <Link className="nav-next" to={nextPath || '/'}>Your next move <span aria-hidden="true">→</span></Link>
              <button className="nav-signout" type="button" onClick={handleLogout}>Sign out</button>
            </>
          ) : !loading && (
            <>
              <Link className="nav-login" to="/login">Sign in</Link>
              <Link className="nav-next nav-next-primary" to="/register">Your next move <span aria-hidden="true">→</span></Link>
            </>
          )}
        </div>
      </div>
      {error && <p className="nav-error" role="alert">{error}</p>}
    </header>
  )
}
