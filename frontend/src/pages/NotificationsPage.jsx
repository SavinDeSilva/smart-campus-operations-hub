import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import {
  Bell,
  Calendar,
  Ticket,
  MessageSquare,
  Megaphone,
  CheckCircle2,
  Clock,
} from 'lucide-react'
import http from '../api/http'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { pathForNotification } from '../lib/notificationNavigate'

function typeLabel(type) {
  switch (type) {
    case 'BOOKING':
      return 'Booking'
    case 'TICKET':
      return 'Ticket'
    case 'COMMENT':
      return 'Comment'
    case 'ANNOUNCEMENT':
      return 'Campus message'
    default:
      return type || 'Update'
  }
}

function iconForType(type) {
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

export default function NotificationsPage() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  const load = async (showLoading = true) => {
    if (showLoading) setLoading(true)
    try {
      const { data } = await http.get('/notifications')
      setItems(Array.isArray(data) ? data : [])
    } finally {
      if (showLoading) setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const markRead = async (id) => {
    try {
      await http.patch(`/notifications/${id}/read`)
      await load(false)
    } catch {
      toast.error('Could not mark as read.')
    }
  }

  const openItem = async (n) => {
    if (!n.readFlag) await markRead(n.id)
    navigate(pathForNotification(n))
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
          Notification center
        </h1>
        <p className="mt-2 max-w-2xl text-slate-600 dark:text-slate-400">
          Booking decisions, ticket updates, comments, and official messages from administrators.
        </p>
      </div>

      <Card className="shadow-lg">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Bell className="h-6 w-6 text-indigo-600" />
            <CardTitle>Inbox</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-24 animate-pulse rounded-2xl bg-slate-100 dark:bg-slate-800" />
              ))}
            </div>
          ) : !items.length ? (
            <div className="flex flex-col items-center py-16 text-center">
              <Bell className="mb-4 h-14 w-14 text-slate-200 dark:text-slate-700" />
              <p className="text-slate-600 dark:text-slate-400">You&apos;re all caught up — no notifications yet.</p>
            </div>
          ) : (
            <ul className="space-y-3">
              {items.map((n, i) => {
                const Icon = iconForType(n.type)
                return (
                  <motion.li
                    key={n.id}
                    layout
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.04 }}
                  >
                    <Card
                      className={
                        !n.readFlag
                          ? 'border-indigo-200/80 bg-indigo-50/50 shadow-md dark:border-indigo-900 dark:bg-indigo-950/20'
                          : 'shadow-sm'
                      }
                    >
                      <CardContent className="flex flex-col gap-4 p-4 sm:flex-row sm:items-start sm:justify-between">
                        <button
                          type="button"
                          onClick={() => openItem(n)}
                          className="flex min-w-0 flex-1 gap-4 text-left"
                        >
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white shadow-sm ring-1 ring-slate-100 dark:bg-slate-800 dark:ring-slate-700">
                            <Icon className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="mb-2 flex flex-wrap gap-2">
                              <Badge variant="primary">{typeLabel(n.type)}</Badge>
                              {!n.readFlag ? (
                                <Badge variant="warning">Unread</Badge>
                              ) : (
                                <Badge variant="success">Read</Badge>
                              )}
                            </div>
                            <p className="font-medium text-slate-900 dark:text-white">{n.message}</p>
                            <p className="mt-2 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                              <Clock className="h-3.5 w-3.5" />
                              {n.createdAt ? new Date(n.createdAt).toLocaleString() : ''}
                            </p>
                          </div>
                          {!n.readFlag && (
                            <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-indigo-500 sm:mt-2" aria-hidden />
                          )}
                        </button>
                        <div className="flex shrink-0 gap-2 sm:flex-col">
                          {!n.readFlag && (
                            <Button
                              variant="secondary"
                              size="sm"
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation()
                                markRead(n.id)
                              }}
                            >
                              <CheckCircle2 className="h-4 w-4" /> Mark read
                            </Button>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  </motion.li>
                )
              })}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
