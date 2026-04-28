import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import {
  Calendar as CalendarIcon,
  Clock,
  Users,
  Building2,
  Filter,
  XCircle,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react'
import http from '../api/http'
import { useAuth } from '../auth/AuthContext'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Badge } from '../components/ui/Badge'
import { Modal } from '../components/ui/Modal'
import { Table, THead, TBody, TR, TH, TD } from '../components/ui/Table'
import { cn } from '../lib/cn'

function bookingBadgeVariant(status) {
  switch (status) {
    case 'APPROVED':
      return 'success'
    case 'REJECTED':
    case 'CANCELLED':
      return 'danger'
    case 'PENDING':
      return 'warning'
    default:
      return 'neutral'
  }
}

function formatAvailabilityWindow(resource) {
  const from = resource?.availableFrom
  const to = resource?.availableTo
  if (!from || !to) return '—'
  if (from === to) return 'Any time'
  return `${from} - ${to}`
}

export default function BookingsPage() {
  const { user } = useAuth()
  const isAdmin = user?.roles?.includes('ADMIN')

  const [myBookings, setMyBookings] = useState([])
  const [allBookings, setAllBookings] = useState([])
  const [resources, setResources] = useState([])
  const [form, setForm] = useState({
    resourceId: '',
    date: '',
    startTime: '',
    endTime: '',
    purpose: '',
    expectedAttendees: '',
  })
  const [resourcePreview, setResourcePreview] = useState(null)
  const [filterStatus, setFilterStatus] = useState('')
  const [filterSearch, setFilterSearch] = useState('')
  const [myStatusFilter, setMyStatusFilter] = useState('')
  const [myDateFilter, setMyDateFilter] = useState('')
  const [cancelId, setCancelId] = useState(null)
  const [rejectModal, setRejectModal] = useState({ open: false, id: null, reason: '' })

  const load = async () => {
    if (!user) return
    if (isAdmin) {
      const res = await http.get('/bookings')
      setAllBookings(res.data || [])
      setMyBookings([])
    } else {
      const mine = await http.get('/bookings/mine')
      setMyBookings(mine.data || [])
      setAllBookings([])
    }
  }

  const loadResources = async () => {
    try {
      const { data } = await http.get('/resources')
      setResources(Array.isArray(data) ? data : [])
    } catch {
      setResources([])
    }
  }

  useEffect(() => {
    load()
  }, [user, isAdmin])

  useEffect(() => {
    if (!user || isAdmin) return
    loadResources()
  }, [user, isAdmin])

  useEffect(() => {
    const id = Number(form.resourceId)
    if (!id || Number.isNaN(id)) {
      setResourcePreview(null)
      return
    }
    let cancelled = false
    http
      .get(`/resources/${id}`)
      .then((res) => {
        if (!cancelled) setResourcePreview(res.data)
      })
      .catch(() => {
        if (!cancelled) setResourcePreview(null)
      })
    return () => {
      cancelled = true
    }
  }, [form.resourceId])

  const filteredAdminBookings = useMemo(() => {
    return allBookings.filter((b) => {
      if (filterStatus && b.status !== filterStatus) return false
      if (filterSearch.trim()) {
        const q = filterSearch.toLowerCase()
        const resName = (b.resource?.name || '').toLowerCase()
        const person = (b.requester?.fullName || '').toLowerCase()
        if (!resName.includes(q) && !person.includes(q)) return false
      }
      return true
    })
  }, [allBookings, filterStatus, filterSearch])

  const filteredMyBookings = useMemo(() => {
    return myBookings.filter((b) => {
      if (myStatusFilter && b.status !== myStatusFilter) return false
      if (myDateFilter && b.date !== myDateFilter) return false
      return true
    })
  }, [myBookings, myStatusFilter, myDateFilter])

  const create = async (e) => {
    e.preventDefault()
    try {
      await http.post('/bookings', {
        ...form,
        resourceId: Number(form.resourceId),
        expectedAttendees: form.expectedAttendees ? Number(form.expectedAttendees) : null,
      })
      toast.success('Booking request submitted.')
      setForm({
        resourceId: '',
        date: '',
        startTime: '',
        endTime: '',
        purpose: '',
        expectedAttendees: '',
      })
      load()
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        err?.response?.data?.data?.message ||
        err?.message ||
        'Could not create booking.'
      toast.error(typeof msg === 'string' ? msg : 'Could not create booking.')
    }
  }

  const review = async (id, status) => {
    if (status === 'REJECTED') {
      setRejectModal({ open: true, id, reason: '' })
      return
    }
    try {
      await http.patch(`/bookings/${id}/review`, { status, rejectionReason: '' })
      toast.success('Booking approved.')
      load()
    } catch (err) {
      toast.error('Could not update booking.')
    }
  }

  const submitReject = async () => {
    const { id, reason } = rejectModal
    try {
      await http.patch(`/bookings/${id}/review`, { status: 'REJECTED', rejectionReason: reason || '' })
      toast.success('Booking rejected.')
      setRejectModal({ open: false, id: null, reason: '' })
      load()
    } catch {
      toast.error('Could not reject booking.')
    }
  }

  const cancelBooking = async () => {
    if (!cancelId) return
    try {
      await http.patch(`/bookings/${cancelId}/cancel`)
      toast.success('Booking cancelled.')
      setCancelId(null)
      load()
    } catch {
      toast.error('Could not cancel booking.')
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
          Bookings
        </h1>
        <p className="mt-2 max-w-3xl text-slate-600 dark:text-slate-400">
          {isAdmin
            ? 'Review requests, approve or reject with reasons. Overlapping slots are blocked per resource.'
            : 'Request spaces with date and time. Track PENDING → APPROVED/REJECTED and cancel approved slots when needed.'}
        </p>
      </div>

      {!isAdmin && (
        <>
          <div className="grid gap-6 lg:grid-cols-2">
            <motion.div initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }}>
              <Card className="h-full overflow-hidden shadow-lg">
                <div className="relative flex min-h-[220px] flex-col justify-end bg-gradient-to-br from-indigo-600 to-blue-700 p-6 text-white">
                  <Building2 className="absolute right-4 top-4 h-24 w-24 opacity-20" />
                  <p className="text-xs font-semibold uppercase tracking-wide text-white/80">Selected resource</p>
                  {resourcePreview ? (
                    <>
                      <h2 className="mt-1 text-2xl font-bold">{resourcePreview.name}</h2>
                      <div className="mt-3 flex flex-wrap gap-2 text-sm">
                        <Badge variant="primary" className="!bg-white/20 !text-white">
                          {resourcePreview.type}
                        </Badge>
                        <Badge variant="success" className="!bg-emerald-500/30 !text-white">
                          Cap. {resourcePreview.capacity}
                        </Badge>
                        <Badge
                          variant={resourcePreview.status === 'ACTIVE' ? 'success' : 'danger'}
                          className="!text-white"
                        >
                          {resourcePreview.status}
                        </Badge>
                      </div>
                      <p className="mt-2 text-sm text-white/90">{resourcePreview.location}</p>
                      <p className="mt-1 text-xs text-white/75">
                        Typically available {formatAvailabilityWindow(resourcePreview)}
                      </p>
                    </>
                  ) : (
                    <p className="mt-2 text-sm text-white/90">
                      Pick a resource from the dropdown to preview details and availability hours.
                    </p>
                  )}
                </div>
              </Card>
            </motion.div>

            <motion.div initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }}>
              <Card className="shadow-lg">
                <CardHeader>
                  <CardTitle>New booking request</CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={create} className="space-y-4">
                    <div>
                      <label className="mb-1.5 flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-400">
                        <Building2 className="h-4 w-4" /> Resource ID
                      </label>
                      <select
                        value={form.resourceId}
                        onChange={(e) => setForm({ ...form, resourceId: e.target.value })}
                        required
                        className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                      >
                        <option value="">Select a resource</option>
                        {resources
                          .filter((resource) => resource.status === 'ACTIVE')
                          .map((resource) => (
                            <option key={resource.id} value={String(resource.id)}>
                              #{resource.id} - {resource.name}
                            </option>
                          ))}
                      </select>
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className="mb-1.5 flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-400">
                          <CalendarIcon className="h-4 w-4" /> Date
                        </label>
                        <input
                          type="date"
                          value={form.date}
                          onChange={(e) => setForm({ ...form, date: e.target.value })}
                          required
                          className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                        />
                      </div>
                      <div>
                        <label className="mb-1.5 flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-400">
                          <Users className="h-4 w-4" /> Expected attendees
                        </label>
                        <input
                          type="number"
                          min={1}
                          placeholder="Optional"
                          value={form.expectedAttendees}
                          onChange={(e) => setForm({ ...form, expectedAttendees: e.target.value })}
                          className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                        />
                      </div>
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className="mb-1.5 flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-400">
                          <Clock className="h-4 w-4" /> Start
                        </label>
                        <input
                          type="time"
                          value={form.startTime}
                          onChange={(e) => setForm({ ...form, startTime: e.target.value })}
                          required
                          className={cn(
                            'w-full rounded-xl border px-3 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white',
                            form.startTime && form.endTime && form.startTime >= form.endTime
                              ? 'border-orange-400 ring-2 ring-orange-200'
                              : 'border-slate-200',
                          )}
                        />
                      </div>
                      <div>
                        <label className="mb-1.5 flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-400">
                          <Clock className="h-4 w-4" /> End
                        </label>
                        <input
                          type="time"
                          value={form.endTime}
                          onChange={(e) => setForm({ ...form, endTime: e.target.value })}
                          required
                          className={cn(
                            'w-full rounded-xl border px-3 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white',
                            form.startTime && form.endTime && form.startTime >= form.endTime
                              ? 'border-orange-400 ring-2 ring-orange-200'
                              : 'border-slate-200',
                          )}
                        />
                      </div>
                    </div>
                    {form.startTime && form.endTime && form.startTime >= form.endTime && (
                      <p className="flex items-center gap-2 text-xs text-orange-700 dark:text-orange-300">
                        <AlertCircle className="h-4 w-4 shrink-0" />
                        End time should be after start time.
                      </p>
                    )}
                    <div>
                      <label className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-slate-400">
                        Purpose
                      </label>
                      <input
                        placeholder="Workshop / Lecture / Meeting"
                        value={form.purpose}
                        onChange={(e) => setForm({ ...form, purpose: e.target.value })}
                        required
                        className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                      />
                    </div>
                    <Button type="submit" size="lg" className="w-full sm:w-auto">
                      Submit request
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </motion.div>
          </div>

          <Card className="shadow-md">
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-4">
                <CardTitle>My bookings</CardTitle>
                <div className="flex flex-wrap gap-3">
                  <select
                    value={myStatusFilter}
                    onChange={(e) => setMyStatusFilter(e.target.value)}
                    className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  >
                    <option value="">All statuses</option>
                    <option>PENDING</option>
                    <option>APPROVED</option>
                    <option>REJECTED</option>
                    <option>CANCELLED</option>
                  </select>
                  <input
                    type="date"
                    value={myDateFilter}
                    onChange={(e) => setMyDateFilter(e.target.value)}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  />
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <THead>
                  <TR>
                    <TH>ID</TH>
                    <TH>Resource</TH>
                    <TH>Date</TH>
                    <TH>Time</TH>
                    <TH>Status</TH>
                    <TH>Note</TH>
                    <TH />
                  </TR>
                </THead>
                <TBody>
                  {filteredMyBookings.map((b) => (
                    <TR key={b.id}>
                      <TD>{b.id}</TD>
                      <TD className="font-medium">{b.resource?.name || `#${b.resource?.id}`}</TD>
                      <TD>{b.date}</TD>
                      <TD>
                        {b.startTime} – {b.endTime}
                      </TD>
                      <TD>
                        <Badge variant={bookingBadgeVariant(b.status)}>{b.status}</Badge>
                      </TD>
                      <TD className="max-w-[200px] truncate text-slate-500">{b.rejectionReason || '—'}</TD>
                      <TD>
                        {b.status === 'APPROVED' && (
                          <Button variant="danger" size="sm" type="button" onClick={() => setCancelId(b.id)}>
                            Cancel
                          </Button>
                        )}
                      </TD>
                    </TR>
                  ))}
                  {!filteredMyBookings.length && (
                    <TR>
                      <TD colSpan={7}>
                        <div className="flex flex-col items-center py-12 text-center">
                          <CalendarIcon className="mb-3 h-12 w-12 text-slate-300 dark:text-slate-600" />
                          <p className="text-slate-500">No bookings match your filters.</p>
                        </div>
                      </TD>
                    </TR>
                  )}
                </TBody>
              </Table>
            </CardContent>
          </Card>
        </>
      )}

      {isAdmin && (
        <Card className="shadow-md">
          <CardHeader>
            <div className="flex flex-wrap items-center gap-2">
              <Filter className="h-5 w-5 text-indigo-600" />
              <CardTitle>All booking requests</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-600">Status</label>
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                >
                  <option value="">All statuses</option>
                  <option>PENDING</option>
                  <option>APPROVED</option>
                  <option>REJECTED</option>
                  <option>CANCELLED</option>
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-600">Search</label>
                <input
                  placeholder="Resource or requester…"
                  value={filterSearch}
                  onChange={(e) => setFilterSearch(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
              </div>
            </div>
            <Table>
              <THead>
                <TR>
                  <TH>ID</TH>
                  <TH>Requester</TH>
                  <TH>Resource</TH>
                  <TH>Date</TH>
                  <TH>Time</TH>
                  <TH>Purpose</TH>
                  <TH>Status</TH>
                  <TH>Actions</TH>
                </TR>
              </THead>
              <TBody>
                {filteredAdminBookings.map((b) => (
                  <TR key={b.id}>
                    <TD>{b.id}</TD>
                    <TD>{b.requester?.fullName}</TD>
                    <TD>{b.resource?.name || `#${b.resource?.id}`}</TD>
                    <TD>{b.date}</TD>
                    <TD>
                      {b.startTime} – {b.endTime}
                    </TD>
                    <TD className="max-w-[180px] truncate">{b.purpose}</TD>
                    <TD>
                      <Badge variant={bookingBadgeVariant(b.status)}>{b.status}</Badge>
                    </TD>
                    <TD>
                      {b.status === 'PENDING' && (
                        <div className="flex flex-wrap gap-2">
                          <Button size="sm" type="button" onClick={() => review(b.id, 'APPROVED')}>
                            <CheckCircle2 className="h-4 w-4" /> Approve
                          </Button>
                          <Button
                            variant="secondary"
                            size="sm"
                            type="button"
                            onClick={() => review(b.id, 'REJECTED')}
                          >
                            <XCircle className="h-4 w-4" /> Reject
                          </Button>
                        </div>
                      )}
                    </TD>
                  </TR>
                ))}
                {!filteredAdminBookings.length && (
                  <TR>
                    <TD colSpan={8}>
                      <div className="py-12 text-center text-slate-500">No booking requests match your filters.</div>
                    </TD>
                  </TR>
                )}
              </TBody>
            </Table>
          </CardContent>
        </Card>
      )}

      <Modal
        open={Boolean(cancelId)}
        onClose={() => setCancelId(null)}
        title="Cancel booking?"
        footer={
          <>
            <Button variant="secondary" onClick={() => setCancelId(null)}>
              Keep
            </Button>
            <Button variant="danger" onClick={cancelBooking}>
              Cancel booking
            </Button>
          </>
        }
      >
        <p className="text-sm text-slate-600 dark:text-slate-400">
          This releases the approved slot so others may request it.
        </p>
      </Modal>

      <Modal
        open={rejectModal.open}
        onClose={() => setRejectModal({ open: false, id: null, reason: '' })}
        title="Reject booking"
        footer={
          <>
            <Button variant="secondary" onClick={() => setRejectModal({ open: false, id: null, reason: '' })}>
              Back
            </Button>
            <Button variant="danger" onClick={submitReject}>
              Confirm reject
            </Button>
          </>
        }
      >
        <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">
          Rejection reason
        </label>
        <textarea
          value={rejectModal.reason}
          onChange={(e) => setRejectModal((m) => ({ ...m, reason: e.target.value }))}
          rows={4}
          className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          placeholder="Explain briefly for the requester…"
        />
      </Modal>
    </div>
  )
}
