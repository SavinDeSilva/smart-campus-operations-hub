import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import { Shield, Send, Users } from 'lucide-react'
import http from '../api/http'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Table, THead, TBody, TR, TH, TD } from '../components/ui/Table'

const roles = ['USER', 'ADMIN', 'TECHNICIAN']

function canReceiveInAppNotifications(user) {
  const names = user.roles?.map((r) => r.name) ?? []
  return !(names.length === 1 && names[0] === 'ADMIN')
}

export default function AdminPage() {
  const [users, setUsers] = useState([])
  const [notifyUserId, setNotifyUserId] = useState('')
  const [notifyMessage, setNotifyMessage] = useState('')
  const [loading, setLoading] = useState(true)

  const load = async () => {
    setLoading(true)
    try {
      const { data } = await http.get('/admin/users')
      setUsers(Array.isArray(data) ? data : [])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const recipients = useMemo(() => users.filter(canReceiveInAppNotifications), [users])

  const setRole = async (userId, role) => {
    try {
      await http.patch(`/admin/users/${userId}/roles`, [role])
      toast.success('Role updated.')
      load()
    } catch {
      toast.error('Could not update role.')
    }
  }

  const sendNotification = async (e) => {
    e.preventDefault()
    if (!notifyUserId || !notifyMessage.trim()) return
    try {
      await http.post('/admin/notifications', {
        recipientUserId: Number(notifyUserId),
        message: notifyMessage.trim().slice(0, 255),
      })
      setNotifyMessage('')
      toast.success('Notification delivered.')
    } catch (err) {
      const raw = err?.response?.data
      const inner = raw?.data
      const msg =
        (typeof inner?.message === 'string' && inner.message) ||
        (typeof raw?.message === 'string' && raw.message) ||
        'Could not send notification.'
      toast.error(msg)
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
          Administrative control
        </h1>
        <p className="mt-2 max-w-3xl text-slate-600 dark:text-slate-400">
          Assign roles and broadcast official messages to campus users. Automatic alerts for bookings and tickets still
          apply separately.
        </p>
      </div>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <Card className="shadow-lg">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Send className="h-6 w-6 text-indigo-600" />
              <CardTitle>Send notification</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <form onSubmit={sendNotification} className="space-y-6">
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Recipients cannot be admin-only accounts. Messages appear in each user&apos;s notification panel with type
                Campus message.
              </p>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label htmlFor="notify-user" className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-slate-400">
                    Recipient
                  </label>
                  <select
                    id="notify-user"
                    value={notifyUserId}
                    onChange={(e) => setNotifyUserId(e.target.value)}
                    required
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  >
                    <option value="">Select user…</option>
                    {recipients.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.fullName} ({u.email})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="notify-msg" className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-slate-400">
                    Message (max 255 characters)
                  </label>
                  <textarea
                    id="notify-msg"
                    maxLength={255}
                    rows={3}
                    placeholder="e.g. Lab 2 will close early today for maintenance."
                    value={notifyMessage}
                    onChange={(e) => setNotifyMessage(e.target.value)}
                    required
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  />
                  <p className="mt-1 text-xs text-slate-500">{notifyMessage.length}/255</p>
                </div>
              </div>
              <Button type="submit">
                <Send className="h-4 w-4" /> Send notification
              </Button>
            </form>
          </CardContent>
        </Card>
      </motion.div>

      <Card className="shadow-md">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Users className="h-6 w-6 text-indigo-600" />
            <CardTitle>User directory</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-12 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800" />
              ))}
            </div>
          ) : (
            <Table>
              <THead>
                <TR>
                  <TH>User</TH>
                  <TH>Email</TH>
                  <TH>Roles</TH>
                  <TH>Set role</TH>
                </TR>
              </THead>
              <TBody>
                {users.map((u) => (
                  <TR key={u.id}>
                    <TD className="font-medium">{u.fullName}</TD>
                    <TD>{u.email}</TD>
                    <TD>{u.roles?.map((r) => r.name).join(', ')}</TD>
                    <TD>
                      <select
                        key={`${u.id}-${u.roles?.map((r) => r.name).join('-')}`}
                        onChange={(e) => {
                          if (e.target.value) setRole(u.id, e.target.value)
                        }}
                        className="w-full min-w-[8rem] rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                        defaultValue=""
                      >
                        <option value="" disabled>
                          Change…
                        </option>
                        {roles.map((r) => (
                          <option key={r} value={r}>
                            {r}
                          </option>
                        ))}
                      </select>
                    </TD>
                  </TR>
                ))}
                {!users.length && (
                  <TR>
                    <TD colSpan={4}>
                      <div className="flex flex-col items-center py-12 text-center text-slate-500">
                        <Shield className="mb-3 h-12 w-12 opacity-40" />
                        No users found.
                      </div>
                    </TD>
                  </TR>
                )}
              </TBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
