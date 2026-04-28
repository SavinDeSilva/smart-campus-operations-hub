import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Search,
  Bell,
  Moon,
  Sun,
  ChevronDown,
  LogOut,
  User,
  Calendar,
  Ticket,
  Megaphone,
  MessageSquare,
} from 'lucide-react'
import toast from 'react-hot-toast'
import http from '../../api/http'
import { useAuth } from '../../auth/AuthContext'
import { useTheme } from '../../context/ThemeContext'
import { cn } from '../../lib/cn'
import { pathForNotification } from '../../lib/notificationNavigate'

function notifyIcon(type) {
  switch (type) {
    case 'BOOKING':
      return Calendar
    case 'TICKET':
      return Ticket
    case 'COMMENT':
      return MessageSquare
    case 'ANNOUNCEMENT':
      return Megaphone
    default:
      return Bell
  }
}

export default function TopBar() {
  const { user, logout } = useAuth()
  const { theme, toggle } = useTheme()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [notifOpen, setNotifOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const [notifications, setNotifications] = useState([])
  const notifRef = useRef(null)
  const profileRef = useRef(null)

  const isAdmin = user?.roles?.includes('ADMIN')
  const isTech = user?.roles?.includes('TECHNICIAN')
  const showNotifPanel = !isAdmin && !isTech

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.readFlag).length,
    [notifications],
  )

  const loadNotifications = async () => {
    if (!showNotifPanel) return
    try {
      const { data } = await http.get('/notifications')
      setNotifications(Array.isArray(data) ? data : [])
    } catch {
      setNotifications([])
    }
  }

  useEffect(() => {
    loadNotifications()
  }, [showNotifPanel])

  useEffect(() => {
    const onDoc = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false)
      if (profileRef.current && !profileRef.current.contains(e.target)) setProfileOpen(false)
    }
    document.addEventListener('mousedown', onDoc)
    return () => document.removeEventListener('mousedown', onDoc)
  }, [])

  const markRead = async (id) => {
    try {
      await http.patch(`/notifications/${id}/read`)
      loadNotifications()
    } catch (err) {
      toast.error('Could not update notification.')
    }
  }

  const onNotifClick = async (n) => {
    if (!n.readFlag) await markRead(n.id)
    setNotifOpen(false)
    navigate(pathForNotification(n))
  }

  const initials =
    user?.fullName
      ?.split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((s) => s[0]?.toUpperCase())
      .join('') || '?'

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b border-slate-200 bg-white/90 px-4 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/90 sm:px-6">
      <div className="relative mx-auto flex w-full max-w-7xl flex-1 items-center gap-3 lg:gap-6">
        <div className="relative min-w-0 flex-1 max-lg:max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            placeholder="Search campus resources, bookings…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:placeholder:text-slate-500"
            aria-label="Search"
          />
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={toggle}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>

          {showNotifPanel && (
            <div className="relative" ref={notifRef}>
              <button
                type="button"
                onClick={() => setNotifOpen((o) => !o)}
                className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                aria-expanded={notifOpen}
                aria-haspopup="true"
                aria-label="Notifications"
              >
                <Bell className="h-5 w-5" />
                {unreadCount > 0 && (
                  <span className="absolute right-1 top-1 flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>

              <AnimatePresence>
                {notifOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -6, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -6, scale: 0.98 }}
                    transition={{ duration: 0.18 }}
                    className="absolute right-0 mt-2 w-[min(100vw-2rem,22rem)] origin-top-right rounded-2xl border border-slate-200 bg-white shadow-xl dark:border-slate-700 dark:bg-slate-900"
                  >
                    <div className="border-b border-slate-100 px-4 py-3 dark:border-slate-800">
                      <p className="text-sm font-semibold text-slate-900 dark:text-white">Notifications</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {unreadCount ? `${unreadCount} unread` : 'All caught up'}
                      </p>
                    </div>
                    <div className="max-h-[min(70vh,24rem)] overflow-y-auto py-2">
                      {!notifications.length ? (
                        <p className="px-4 py-8 text-center text-sm text-slate-500">No notifications yet.</p>
                      ) : (
                        notifications.slice(0, 12).map((n) => {
                          const Icon = notifyIcon(n.type)
                          return (
                            <button
                              key={n.id}
                              type="button"
                              onClick={() => onNotifClick(n)}
                              className={cn(
                                'flex w-full gap-3 px-4 py-3 text-left transition hover:bg-slate-50 dark:hover:bg-slate-800',
                                !n.readFlag && 'bg-indigo-50/80 dark:bg-indigo-950/30',
                              )}
                            >
                              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800">
                                <Icon className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                              </div>
                              <div className="min-w-0 flex-1">
                                <p className="line-clamp-2 text-sm text-slate-800 dark:text-slate-200">{n.message}</p>
                                <p className="mt-1 text-xs text-slate-500">
                                  {n.createdAt ? new Date(n.createdAt).toLocaleString() : ''}
                                </p>
                              </div>
                              {!n.readFlag && (
                                <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-indigo-500" aria-hidden />
                              )}
                            </button>
                          )
                        })
                      )}
                    </div>
                    <div className="border-t border-slate-100 p-2 dark:border-slate-800">
                      <Link
                        to="/notifications"
                        className="block rounded-xl px-3 py-2 text-center text-sm font-medium text-indigo-600 hover:bg-indigo-50 dark:text-indigo-400 dark:hover:bg-indigo-950/40"
                        onClick={() => setNotifOpen(false)}
                      >
                        View all
                      </Link>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}

          <div className="relative" ref={profileRef}>
            <button
              type="button"
              onClick={() => setProfileOpen((o) => !o)}
              className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white py-1.5 pl-2 pr-2 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700 sm:pr-3"
              aria-expanded={profileOpen}
              aria-haspopup="true"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-blue-600 text-xs font-semibold text-white shadow-sm">
                {initials}
              </span>
              <span className="hidden max-w-[140px] truncate text-sm font-medium text-slate-700 dark:text-slate-200 sm:block">
                {user?.fullName}
              </span>
              <ChevronDown className="hidden h-4 w-4 text-slate-400 sm:block" />
            </button>

            <AnimatePresence>
              {profileOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.15 }}
                  className="absolute right-0 mt-2 w-56 origin-top-right rounded-2xl border border-slate-200 bg-white py-2 shadow-xl dark:border-slate-700 dark:bg-slate-900"
                >
                  <div className="border-b border-slate-100 px-4 py-3 dark:border-slate-800">
                    <p className="truncate text-sm font-medium text-slate-900 dark:text-white">{user?.fullName}</p>
                    <p className="truncate text-xs text-slate-500 dark:text-slate-400">{user?.email}</p>
                  </div>
                  <Link
                    to="/dashboard"
                    className="flex items-center gap-2 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800"
                    onClick={() => setProfileOpen(false)}
                  >
                    <User className="h-4 w-4" /> Dashboard
                  </Link>
                  <button
                    type="button"
                    className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/30"
                    onClick={async () => {
                      setProfileOpen(false)
                      await logout()
                      window.location.href = '/login'
                    }}
                  >
                    <LogOut className="h-4 w-4" /> Logout
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </header>
  )
}
