import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import {
  Ticket as TicketIcon,
  AlertTriangle,
  User,
  ImageIcon,
  Plus,
  ExternalLink,
} from 'lucide-react'
import http from '../api/http'
import { useAuth } from '../auth/AuthContext'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Badge } from '../components/ui/Badge'
import { Modal } from '../components/ui/Modal'
import { fileUrl } from '../lib/apiBase'

const KANBAN_COLUMNS = ['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED', 'REJECTED']

function priorityVariant(p) {
  switch (p) {
    case 'HIGH':
      return 'danger'
    case 'MEDIUM':
      return 'warning'
    default:
      return 'neutral'
  }
}

function TicketPreviewThumb({ attachmentPaths }) {
  const first = attachmentPaths?.[0]
  const src = first ? fileUrl(first) : null
  if (!src)
    return (
      <div className="flex h-12 w-16 items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800">
        <ImageIcon className="h-5 w-5 text-slate-400" />
      </div>
    )
  return (
    <img
      src={src}
      alt=""
      className="h-12 w-16 rounded-lg object-cover ring-1 ring-slate-200 dark:ring-slate-700"
      onError={(e) => {
        e.target.style.display = 'none'
      }}
    />
  )
}

export default function TicketsPage() {
  const { user } = useAuth()
  const isAdmin = user?.roles?.includes('ADMIN')
  const isTechnician = user?.roles?.includes('TECHNICIAN')
  const isStaff = isAdmin || isTechnician

  const [tickets, setTickets] = useState([])
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState({
    resourceId: '',
    location: '',
    category: '',
    description: '',
    priority: 'MEDIUM',
    preferredContactDetails: '',
  })
  const [files, setFiles] = useState([])
  const [statusModal, setStatusModal] = useState({
    open: false,
    ticketId: null,
    status: '',
    resolutionNotes: '',
    rejectionReason: '',
  })

  const load = async () => {
    setLoading(true)
    try {
      if (isStaff) {
        const { data } = await http.get('/tickets')
        setTickets(data || [])
      } else {
        const { data } = await http.get('/tickets/mine')
        setTickets(data || [])
      }
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (user) load()
  }, [user, isStaff])

  const byColumn = useMemo(() => {
    const map = {}
    KANBAN_COLUMNS.forEach((c) => {
      map[c] = []
    })
    tickets.forEach((t) => {
      const col = map[t.status] !== undefined ? t.status : 'OPEN'
      if (map[col]) map[col].push(t)
      else map.OPEN.push(t)
    })
    KANBAN_COLUMNS.forEach((c) => {
      map[c].sort((a, b) => (b.id || 0) - (a.id || 0))
    })
    return map
  }, [tickets])

  const submit = async (e) => {
    e.preventDefault()
    try {
      const fd = new FormData()
      fd.append('payload', JSON.stringify({ ...form, resourceId: form.resourceId ? Number(form.resourceId) : null }))
      Array.from(files).slice(0, 3).forEach((f) => fd.append('attachments', f))
      await http.post('/tickets', fd)
      toast.success('Ticket submitted.')
      setForm({
        resourceId: '',
        location: '',
        category: '',
        description: '',
        priority: 'MEDIUM',
        preferredContactDetails: '',
      })
      setFiles([])
      load()
    } catch {
      toast.error('Could not create ticket.')
    }
  }

  const queueStatusChange = (ticketId, status) => {
    if (status === 'RESOLVED') {
      setStatusModal({
        open: true,
        ticketId,
        status,
        resolutionNotes: '',
        rejectionReason: '',
      })
      return
    }
    if (status === 'REJECTED') {
      setStatusModal({
        open: true,
        ticketId,
        status,
        resolutionNotes: '',
        rejectionReason: '',
      })
      return
    }
    patchStatus(ticketId, status, {})
  }

  const patchStatus = async (ticketId, status, extra) => {
    try {
      const payload = { status, ...extra }
      await http.patch(`/tickets/${ticketId}/status`, payload)
      toast.success(`Status updated to ${status.replace('_', ' ')}`)
      load()
      setStatusModal({
        open: false,
        ticketId: null,
        status: '',
        resolutionNotes: '',
        rejectionReason: '',
      })
    } catch {
      toast.error('Could not update status.')
    }
  }

  const confirmStatusModal = () => {
    const { ticketId, status, resolutionNotes, rejectionReason } = statusModal
    if (status === 'RESOLVED') patchStatus(ticketId, status, { resolutionNotes })
    else if (status === 'REJECTED') patchStatus(ticketId, status, { rejectionReason })
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
          Maintenance & ticketing
        </h1>
        <p className="mt-2 max-w-3xl text-slate-600 dark:text-slate-400">
          {isStaff
            ? 'Workflow queue: drag priority by updating status per card.'
            : 'Report issues with priority and evidence. Track progress on the board and open a ticket for details.'}
        </p>
      </div>

      {!isStaff && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <Card className="shadow-lg">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Plus className="h-5 w-5 text-indigo-600" />
                <CardTitle>New incident ticket</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-600">Resource ID (optional)</label>
                  <input
                    placeholder="e.g. 5"
                    value={form.resourceId}
                    onChange={(e) => setForm({ ...form, resourceId: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-600">Location</label>
                  <input
                    placeholder="Library — 3F"
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                    required
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-600">Category</label>
                  <input
                    placeholder="Projector / Network"
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    required
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-600">Priority</label>
                  <select
                    value={form.priority}
                    onChange={(e) => setForm({ ...form, priority: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  >
                    <option>LOW</option>
                    <option>MEDIUM</option>
                    <option>HIGH</option>
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-xs font-medium text-slate-600">Preferred contact</label>
                  <input
                    placeholder="Email or phone"
                    value={form.preferredContactDetails}
                    onChange={(e) => setForm({ ...form, preferredContactDetails: e.target.value })}
                    required
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-xs font-medium text-slate-600">Evidence (max 3)</label>
                  <input
                    type="file"
                    multiple
                    accept=".jpg,.jpeg,.png,.pdf,image/jpeg,image/png,application/pdf"
                    onChange={(e) => setFiles(e.target.files)}
                    className="w-full text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-xs font-medium text-slate-600">Description</label>
                  <textarea
                    placeholder="Describe the issue…"
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    required
                    rows={4}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  />
                </div>
                <div className="sm:col-span-2">
                  <Button type="submit">Submit ticket</Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </motion.div>
      )}

      <div>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <TicketIcon className="h-6 w-6 text-indigo-600" />
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
              {isStaff ? 'Ticket queue' : 'My tickets'}
            </h2>
          </div>
        </div>

        {loading ? (
          <div className="grid gap-4 md:grid-cols-3 xl:grid-cols-5">
            {KANBAN_COLUMNS.map((c) => (
              <div key={c} className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-900/50">
                <div className="h-6 w-24 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
                <div className="h-28 animate-pulse rounded-xl bg-slate-200 dark:bg-slate-700" />
              </div>
            ))}
          </div>
        ) : (
          <div className="flex gap-4 overflow-x-auto pb-2 md:grid md:min-h-[420px] md:grid-cols-3 md:overflow-visible xl:grid-cols-5">
            {KANBAN_COLUMNS.map((col) => (
              <div
                key={col}
                className="flex min-w-[280px] shrink-0 flex-col rounded-2xl border border-slate-200 bg-slate-50/80 dark:border-slate-800 dark:bg-slate-900/40 md:min-w-0"
              >
                <div className="border-b border-slate-200 px-4 py-3 dark:border-slate-800">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{col.replace('_', ' ')}</p>
                  <p className="text-sm font-bold text-slate-900 dark:text-white">{byColumn[col]?.length ?? 0}</p>
                </div>
                <div className="flex flex-1 flex-col gap-3 p-3">
                  {(byColumn[col] || []).map((t, idx) => (
                    <motion.div
                      key={t.id}
                      layout
                      initial={{ opacity: 0, scale: 0.98 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: idx * 0.03 }}
                      whileHover={{ scale: 1.02 }}
                    >
                      <Card className="shadow-md transition-shadow hover:shadow-xl">
                        <CardContent className="space-y-3 p-4">
                          <div className="flex gap-3">
                            <TicketPreviewThumb attachmentPaths={t.attachmentPaths} />
                            <div className="min-w-0 flex-1">
                              <Link
                                to={`/tickets/${t.id}`}
                                state={{ ticket: t }}
                                className="group flex items-start justify-between gap-2"
                              >
                                <span className="font-semibold text-slate-900 group-hover:text-indigo-600 dark:text-white dark:group-hover:text-indigo-400">
                                  #{t.id} — {t.category}
                                </span>
                                <ExternalLink className="h-4 w-4 shrink-0 text-slate-400 opacity-0 transition group-hover:opacity-100" />
                              </Link>
                              <div className="mt-2 flex flex-wrap gap-2">
                                <Badge variant={priorityVariant(t.priority)}>{t.priority}</Badge>
                                <Badge
                                  variant={
                                    t.status === 'RESOLVED' || t.status === 'CLOSED'
                                      ? 'success'
                                      : t.status === 'REJECTED'
                                        ? 'danger'
                                        : 'warning'
                                  }
                                >
                                  {t.status}
                                </Badge>
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
                            <User className="h-3.5 w-3.5 shrink-0" />
                            <span className="truncate">
                              {t.assignedTechnician?.fullName || 'Unassigned'}
                            </span>
                          </div>
                          {isStaff && (
                            <div>
                              <label className="sr-only">Change status</label>
                              <select
                                key={`${t.id}-${t.status}`}
                                defaultValue={t.status}
                                onChange={(e) => queueStatusChange(t.id, e.target.value)}
                                className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs font-medium dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                              >
                                <option value="OPEN">OPEN</option>
                                <option value="IN_PROGRESS">IN_PROGRESS</option>
                                <option value="RESOLVED">RESOLVED</option>
                                <option value="CLOSED">CLOSED</option>
                                {isAdmin && <option value="REJECTED">REJECTED</option>}
                              </select>
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                  {!byColumn[col]?.length && (
                    <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 py-8 text-center text-xs text-slate-400 dark:border-slate-700">
                      <AlertTriangle className="mb-2 h-8 w-8 opacity-40" />
                      Empty
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <Modal
        open={statusModal.open && (statusModal.status === 'RESOLVED' || statusModal.status === 'REJECTED')}
        onClose={() =>
          setStatusModal({
            open: false,
            ticketId: null,
            status: '',
            resolutionNotes: '',
            rejectionReason: '',
          })
        }
        title={statusModal.status === 'RESOLVED' ? 'Resolution notes' : 'Reject ticket'}
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() =>
                setStatusModal({
                  open: false,
                  ticketId: null,
                  status: '',
                  resolutionNotes: '',
                  rejectionReason: '',
                })
              }
            >
              Cancel
            </Button>
            <Button onClick={confirmStatusModal}>Confirm</Button>
          </>
        }
      >
        {statusModal.status === 'RESOLVED' ? (
          <textarea
            value={statusModal.resolutionNotes}
            onChange={(e) => setStatusModal((m) => ({ ...m, resolutionNotes: e.target.value }))}
            rows={5}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            placeholder="What was fixed?"
          />
        ) : (
          <textarea
            value={statusModal.rejectionReason}
            onChange={(e) => setStatusModal((m) => ({ ...m, rejectionReason: e.target.value }))}
            rows={5}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            placeholder="Reason for rejection…"
          />
        )}
      </Modal>
    </div>
  )
}
