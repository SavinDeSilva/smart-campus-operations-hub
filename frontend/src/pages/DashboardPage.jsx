import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  CalendarCheck,
  Ticket,
  Activity,
  TrendingUp,
  Bell,
} from 'lucide-react'
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts'
import http from '../api/http'
import { useAuth } from '../auth/AuthContext'
import { Card, CardContent } from '../components/ui/Card'
import { Skeleton, SkeletonCard } from '../components/ui/Skeleton'
import { Badge } from '../components/ui/Badge'
import { motion } from 'framer-motion'

export default function DashboardPage() {
  const { user } = useAuth()
  const [loading, setLoading] = useState(true)
  const [myBookings, setMyBookings] = useState([])
  const [myTickets, setMyTickets] = useState([])
  const [notifications, setNotifications] = useState([])
  const [adminBookings, setAdminBookings] = useState([])

  const isAdmin = user?.roles?.includes('ADMIN')
  const isTech = user?.roles?.includes('TECHNICIAN')
  const isCampusUser = !isAdmin && !isTech

  useEffect(() => {
    let cancelled = false
    async function load() {
      setLoading(true)
      try {
        const tasks = []
        if (isAdmin) {
          tasks.push(
            http.get('/bookings').then((r) => ({ adminBookings: r.data })),
          )
        } else {
          tasks.push(
            http.get('/bookings/mine').then((r) => ({ myBookings: r.data })),
          )
        }
        tasks.push(http.get('/tickets/mine').then((r) => ({ myTickets: r.data })))
        if (isCampusUser) {
          tasks.push(http.get('/notifications').then((r) => ({ notifications: r.data })))
        }
        const results = await Promise.all(tasks)
        if (cancelled) return
        const merged = Object.assign({}, ...results)
        if (merged.myBookings) setMyBookings(merged.myBookings || [])
        if (merged.adminBookings) setAdminBookings(merged.adminBookings || [])
        setMyTickets(merged.myTickets || [])
        setNotifications(merged.notifications || [])
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    load()
    return () => {
      cancelled = true
    }
  }, [isAdmin, isCampusUser])

  const bookingsList = isAdmin ? adminBookings : myBookings

  const bookingsForChart = useMemo(() => {
    const counts = {}
    bookingsList.forEach((b) => {
      counts[b.status] = (counts[b.status] || 0) + 1
    })
    return Object.entries(counts).map(([name, total]) => ({ name, total }))
  }, [bookingsList])

  const pendingBookings = useMemo(() => {
    return bookingsList.filter((b) => b.status === 'PENDING').length
  }, [bookingsList])

  const openTickets = useMemo(
    () => myTickets.filter((t) => t.status === 'OPEN' || t.status === 'IN_PROGRESS').length,
    [myTickets],
  )

  const recentActivity = useMemo(() => {
    const notes = notifications.slice(0, 6).map((n) => ({
      kind: 'notification',
      label: n.message,
      time: n.createdAt,
      type: n.type,
    }))
    const bookingRows = bookingsList.slice(0, 4).map((b) => ({
      kind: 'booking',
      label: `Booking #${b.id} — ${b.resource?.name || 'Resource'} (${b.status})`,
      time: b.updatedAt || b.createdAt,
    }))
    return [...notes, ...bookingRows]
      .filter((x) => x.time)
      .sort((a, b) => new Date(b.time) - new Date(a.time))
      .slice(0, 8)
  }, [notifications, bookingsList])

  if (loading) {
    return (
      <div className="space-y-8">
        <Skeleton className="h-10 w-64 max-w-full" />
        <Skeleton className="h-5 w-96 max-w-full" />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
        <Skeleton className="h-64 w-full rounded-2xl" />
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <div>
        <motion.h1
          className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
        >
          Welcome back, {user?.fullName?.split(' ')[0] || 'there'}
        </motion.h1>
        <p className="mt-2 max-w-2xl text-slate-600 dark:text-slate-400">
          Your campus operations overview — bookings, tickets, and activity at a glance.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <motion.div whileHover={{ scale: 1.02 }} transition={{ type: 'spring', stiffness: 400, damping: 25 }}>
          <Card className="overflow-hidden shadow-md transition-shadow hover:shadow-lg">
            <CardContent className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
                  {isAdmin ? 'All bookings' : 'My bookings'}
                </span>
                <CalendarCheck className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
              </div>
              <p className="text-3xl font-bold text-slate-900 dark:text-white">{bookingsList.length}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {pendingBookings} pending approval
              </p>
              <Link
                to="/bookings"
                className="inline-flex items-center gap-1 text-sm font-medium text-indigo-600 hover:text-indigo-700 dark:text-indigo-400"
              >
                Manage <ArrowRight className="h-4 w-4" />
              </Link>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div whileHover={{ scale: 1.02 }} transition={{ type: 'spring', stiffness: 400, damping: 25 }}>
          <Card className="overflow-hidden shadow-md transition-shadow hover:shadow-lg">
            <CardContent className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-slate-500 dark:text-slate-400">My tickets</span>
                <Ticket className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
              </div>
              <p className="text-3xl font-bold text-slate-900 dark:text-white">{myTickets.length}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">{openTickets} active in workflow</p>
              <Link
                to="/tickets"
                className="inline-flex items-center gap-1 text-sm font-medium text-indigo-600 hover:text-indigo-700 dark:text-indigo-400"
              >
                View board <ArrowRight className="h-4 w-4" />
              </Link>
            </CardContent>
          </Card>
        </motion.div>

        {isCampusUser && (
          <motion.div whileHover={{ scale: 1.02 }} transition={{ type: 'spring', stiffness: 400, damping: 25 }}>
            <Card className="overflow-hidden shadow-md transition-shadow hover:shadow-lg">
              <CardContent className="flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-slate-500 dark:text-slate-400">Notifications</span>
                  <Bell className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                </div>
                <p className="text-3xl font-bold text-slate-900 dark:text-white">{notifications.length}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {notifications.filter((n) => !n.readFlag).length} unread
                </p>
                <Link
                  to="/notifications"
                  className="inline-flex items-center gap-1 text-sm font-medium text-indigo-600 hover:text-indigo-700 dark:text-indigo-400"
                >
                  Open inbox <ArrowRight className="h-4 w-4" />
                </Link>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {(isAdmin || isTech) && (
          <motion.div whileHover={{ scale: 1.02 }} transition={{ type: 'spring', stiffness: 400, damping: 25 }}>
            <Card className="overflow-hidden shadow-md transition-shadow hover:shadow-lg">
              <CardContent className="flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-slate-500 dark:text-slate-400">Operations</span>
                  <TrendingUp className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                </div>
                <p className="text-lg font-semibold text-slate-900 dark:text-white">
                  {isAdmin ? 'Admin controls' : 'Technician queue'}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Use Tickets and Bookings for workflow actions.
                </p>
                <Link
                  to={isAdmin ? '/admin' : '/tickets'}
                  className="inline-flex items-center gap-1 text-sm font-medium text-indigo-600 hover:text-indigo-700 dark:text-indigo-400"
                >
                  Go <ArrowRight className="h-4 w-4" />
                </Link>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </div>

      {isAdmin && (
        <Card className="shadow-md">
          <CardContent className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Activity className="h-5 w-5 text-indigo-600" />
                <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Quick stats</h2>
              </div>
              <Badge variant="primary">{adminBookings.length} total bookings</Badge>
            </div>
            <div className="grid gap-4 lg:grid-cols-3">
              <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800/60">
                <p className="text-sm text-slate-500 dark:text-slate-400">Pending review</p>
                <p className="mt-1 text-2xl font-bold text-orange-600 dark:text-orange-400">{pendingBookings}</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800/60">
                <p className="text-sm text-slate-500 dark:text-slate-400">Approved</p>
                <p className="mt-1 text-2xl font-bold text-emerald-600 dark:text-emerald-400">
                  {adminBookings.filter((b) => b.status === 'APPROVED').length}
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800/60">
                <p className="text-sm text-slate-500 dark:text-slate-400">Rejected</p>
                <p className="mt-1 text-2xl font-bold text-red-600 dark:text-red-400">
                  {adminBookings.filter((b) => b.status === 'REJECTED').length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="shadow-md">
          <CardContent>
            <h2 className="mb-4 text-lg font-semibold text-slate-900 dark:text-white">Booking distribution</h2>
            <div className="h-64 w-full">
              {bookingsForChart.length ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={bookingsForChart}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-slate-200 dark:stroke-slate-700" />
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} stroke="#64748b" />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11 }} stroke="#64748b" />
                    <Tooltip
                      contentStyle={{
                        borderRadius: '12px',
                        border: '1px solid #e2e8f0',
                      }}
                    />
                    <Bar dataKey="total" fill="#6366f1" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex h-full items-center justify-center text-sm text-slate-500">
                  No booking data yet for charts.
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-md">
          <CardContent>
            <div className="mb-4 flex items-center gap-2">
              <Activity className="h-5 w-5 text-indigo-600" />
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Recent activity</h2>
            </div>
            <ul className="space-y-3">
              {recentActivity.length ? (
                recentActivity.map((item, idx) => (
                  <motion.li
                    key={`${item.kind}-${idx}-${item.label}`}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.04 }}
                    className="flex gap-3 rounded-xl border border-slate-100 bg-slate-50/80 px-3 py-2 text-sm dark:border-slate-800 dark:bg-slate-800/40"
                  >
                    <span className="mt-0.5 h-2 w-2 shrink-0 rounded-full bg-indigo-500" />
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-slate-800 dark:text-slate-100">{item.label}</p>
                      <p className="text-xs text-slate-500">
                        {item.time ? new Date(item.time).toLocaleString() : ''}
                      </p>
                    </div>
                  </motion.li>
                ))
              ) : (
                <li className="rounded-xl border border-dashed border-slate-200 py-12 text-center text-sm text-slate-500 dark:border-slate-700">
                  Nothing recent yet — create a booking or ticket to see activity here.
                </li>
              )}
            </ul>
          </CardContent>
        </Card>
      </div>

      <Card className="shadow-md">
        <CardContent>
          <h2 className="mb-4 text-lg font-semibold text-slate-900 dark:text-white">Shortcuts</h2>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/resources"
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm transition hover:border-indigo-300 hover:shadow-md dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-indigo-600"
            >
              Facilities catalogue
            </Link>
            <Link
              to="/bookings"
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm transition hover:border-indigo-300 hover:shadow-md dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-indigo-600"
            >
              Bookings
            </Link>
            <Link
              to="/tickets"
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm transition hover:border-indigo-300 hover:shadow-md dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-indigo-600"
            >
              Tickets
            </Link>
            {isCampusUser && (
              <Link
                to="/notifications"
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm transition hover:border-indigo-300 hover:shadow-md dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-indigo-600"
              >
                Notifications
              </Link>
            )}
            {isAdmin && (
              <Link
                to="/admin"
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm transition hover:border-indigo-300 hover:shadow-md dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-indigo-600"
              >
                Admin
              </Link>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
