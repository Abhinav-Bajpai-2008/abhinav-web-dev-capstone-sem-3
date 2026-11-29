import { useEffect } from 'react'
import { Link, Route, Routes, useLocation } from 'react-router-dom'
import AdminDashboard from './pages/AdminDashboard'
import CookDashboard from './pages/CookDashboard'
import CustomerDashboard from './pages/CustomerDashboard'
import HomeShowcase from './pages/HomeShowcase'
import Login from './pages/Login'
import Register from './pages/Register'
import Unauthorized from './pages/Unauthorized'
import Navbar from './components/Navbar'
import ProtectedRoute from './components/ProtectedRoute'
import { useAuth } from './context/useAuth'
import './App.css'

const CURRENT_YEAR = new Date().getFullYear()

function NotFound() {
  return (
    <main className="page-shell centered-page">
      <span className="eyebrow">404 · NOT FOUND</span>
      <h1>This page wandered off.</h1>
      <Link className="button" to="/">Back to SpideyDabba</Link>
    </main>
  )
}

export default function App() {
  const { authError } = useAuth()
  const { pathname, hash } = useLocation()
  const isShowcase = pathname === '/'

  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0, behavior: 'auto' })
      return
    }
    const target = document.getElementById(hash.slice(1))
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }, [pathname, hash])

  return (
    <>
      <Navbar />
      {authError && <div className="global-notice" role="status">Session could not be restored: {authError}</div>}
      <Routes>
        <Route path="/" element={<HomeShowcase />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/unauthorized" element={<Unauthorized />} />
        <Route
          path="/customer"
          element={<ProtectedRoute allowedRoles={['customer']}><CustomerDashboard /></ProtectedRoute>}
        />
        <Route
          path="/cook"
          element={<ProtectedRoute allowedRoles={['cook']}><CookDashboard /></ProtectedRoute>}
        />
        <Route
          path="/admin"
          element={<ProtectedRoute allowedRoles={['admin']}><AdminDashboard /></ProtectedRoute>}
        />
        <Route path="*" element={<NotFound />} />
      </Routes>
      {!isShowcase && (
        <footer className="site-footer">
          <Link className="brand brand-footer" to="/"><span className="brand-mark">✳</span><span>SPIDEYDABBA</span></Link>
          <span>HOME FOOD. BETTER ROUTINES. ZERO WASTE.</span>
          <span>© {CURRENT_YEAR} SpideyDabba</span>
        </footer>
      )}
    </>
  )
}
