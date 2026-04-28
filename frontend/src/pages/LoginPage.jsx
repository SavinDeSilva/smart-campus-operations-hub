import { useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { LogIn } from 'lucide-react'
import { useAuth } from '../auth/AuthContext'
import http from '../api/http'
import { Card, CardContent } from '../components/ui/Card'
import { Button } from '../components/ui/Button'

export default function LoginPage() {
  const { user, refresh } = useAuth()
  const [loginUrl, setLoginUrl] = useState('http://localhost:8080/oauth2/authorization/google')
  const [authMode, setAuthMode] = useState('user')
  const [adminForm, setAdminForm] = useState({ username: 'admin', password: '123' })
  const [adminLoading, setAdminLoading] = useState(false)
  const [adminError, setAdminError] = useState('')

  useEffect(() => {
    http.get('/public/auth/login-url').then(({ data }) => setLoginUrl(data.url)).catch(() => {})
  }, [])

  if (user) return <Navigate to="/dashboard" replace />

  const loginAsAdmin = async (e) => {
    e.preventDefault()
    setAdminLoading(true)
    setAdminError('')
    try {
      await http.post('/public/auth/admin-login', {
        username: adminForm.username,
        password: adminForm.password,
      })
      await refresh()
    } catch (err) {
      const raw = err?.response?.data
      const inner = raw?.data
      const msg =
        (typeof inner?.message === 'string' && inner.message) ||
        (typeof raw?.message === 'string' && raw.message) ||
        err?.message ||
        `HTTP ${err?.response?.status ?? '?'}`
      setAdminError(`Login failed: ${msg}`)
    } finally {
      setAdminLoading(false)
    }
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-slate-50 via-white to-indigo-50 text-white dark:from-slate-950 dark:via-slate-900 dark:to-indigo-950">
      <header className="relative z-10 overflow-hidden border-b border-white/20">
        <img src="/banner.jpeg" alt="Campus banner" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-slate-950/55" />
        <div className="relative mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <img src="/logo.png" alt="Smart Campus logo" className="h-10 w-10 rounded-xl object-cover shadow-lg" />
            <div>
              <p className="text-base font-semibold">Smart Campus</p>
              <p className="text-xs text-white/70">Operations Hub</p>
            </div>
          </div>
        </div>
      </header>
      <div className="relative z-10 flex flex-col lg:flex-row">
      <img src="/images.jpeg" alt="Campus section background" className="absolute inset-0 h-full w-full object-cover" />
      <div className="absolute inset-0 bg-white/88 dark:bg-slate-950/82" />
      <motion.div
        className="relative flex flex-1 flex-col justify-center px-6 py-16 lg:px-16 xl:px-24"
        initial={{ opacity: 0, x: -16 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.35 }}
      >
        <div className="mx-auto max-w-lg">
          <h1 className="text-4xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-5xl">
            Campus resources &amp; service requests
          </h1>
          <p className="mt-6 text-lg leading-relaxed text-slate-700 dark:text-slate-300">
            One place for facilities booking, maintenance tickets, and operational updates — built for universities and
            campus teams.
          </p>
          <ul className="mt-8 space-y-3 text-sm text-slate-700 dark:text-slate-300">
            <li className="flex items-start gap-2">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-500" />
              Secure Google sign-in or demo admin access
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-500" />
              Real-time notifications for decisions and comments
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-500" />
              Role-based dashboards for users, technicians, and admins
            </li>
          </ul>
        </div>
      </motion.div>

      <div className="relative flex flex-1 items-center justify-center px-6 py-12 lg:py-16">
        <motion.div
          className="w-full max-w-md"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.08 }}
        >
          <Card className="border-white/20 bg-white/95 shadow-2xl shadow-indigo-500/20">
            <CardContent className="space-y-6 p-8">
              <div>
                <h2 className="text-xl font-semibold text-slate-900 dark:text-white">Sign in</h2>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                  Choose your login method below.
                </p>
              </div>
              <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('user')
                    setAdminError('')
                  }}
                  className={`rounded-lg px-3 py-2 text-sm font-medium transition ${
                    authMode === 'user'
                      ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-white'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                  }`}
                >
                  User login
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('admin')
                    setAdminError('')
                  }}
                  className={`rounded-lg px-3 py-2 text-sm font-medium transition ${
                    authMode === 'admin'
                      ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-white'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                  }`}
                >
                  Admin login
                </button>
              </div>
              <div className="flex flex-col gap-3">
                {authMode === 'user' ? (
                  <a
                    href={loginUrl}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-base font-medium text-white shadow-sm transition-colors hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 dark:bg-indigo-500 dark:hover:bg-indigo-600 dark:focus-visible:ring-offset-slate-900"
                  >
                    <LogIn className="h-5 w-5" /> Continue with Google
                  </a>
                ) : (
                  <form className="space-y-3" onSubmit={loginAsAdmin}>
                    <input
                      type="text"
                      placeholder="Username"
                      value={adminForm.username}
                      onChange={(e) => setAdminForm((f) => ({ ...f, username: e.target.value }))}
                      required
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:placeholder:text-slate-400"
                    />
                    <input
                      type="password"
                      placeholder="Password (default: 123)"
                      value={adminForm.password}
                      onChange={(e) => setAdminForm((f) => ({ ...f, password: e.target.value }))}
                      required
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:placeholder:text-slate-400"
                    />
                    <Button size="lg" type="submit" className="w-full" disabled={adminLoading}>
                      {adminLoading ? 'Signing in…' : 'Sign in as Admin'}
                    </Button>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Demo credentials: <span className="font-semibold">admin / 123</span>
                    </p>
                  </form>
                )}
              </div>
              {adminError ? (
                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/50 dark:text-red-200">
                  {adminError}
                </div>
              ) : null}
            </CardContent>
          </Card>
        </motion.div>
      </div>
      </div>
      <footer className="relative z-10 border-t border-slate-200/80 dark:border-white/15">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-6 py-3 text-xs text-slate-600 dark:text-white/75">
          <span>Smart Campus Operations Hub</span>
          <span>{new Date().getFullYear()} All rights reserved.</span>
        </div>
      </footer>
    </div>
  )
}
