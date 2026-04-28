import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import toast from 'react-hot-toast'
import {
  ArrowLeft,
  User,
  MapPin,
  Calendar,
  MessageSquare,
  Image as ImageIcon,
  X,
} from 'lucide-react'
import http from '../api/http'
import { useAuth } from '../auth/AuthContext'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Badge } from '../components/ui/Badge'
import { Skeleton } from '../components/ui/Skeleton'
import { fileUrl } from '../lib/apiBase'
import { cn } from '../lib/cn'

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

export default function TicketDetailPage() {
  const { ticketId } = useParams()
  const location = useLocation()
  const navigate = useNavigate()
  const { user } = useAuth()

  const isAdmin = user?.roles?.includes('ADMIN')
  const isTechnician = user?.roles?.includes('TECHNICIAN')
  const isStaff = isAdmin || isTechnician

  const [ticket, setTicket] = useState(location.state?.ticket || null)
  const [comments, setComments] = useState([])
  const [loading, setLoading] = useState(!location.state?.ticket)
  const [commentsLoading, setCommentsLoading] = useState(true)
  const [newComment, setNewComment] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [zoomSrc, setZoomSrc] = useState(null)

  const idNum = Number(ticketId)

  useEffect(() => {
    let cancelled = false
    async function resolveTicket() {
      if (ticket?.id === idNum) {
        setLoading(false)
        return
      }
      setLoading(true)
      try {
        const path = isStaff ? '/tickets' : '/tickets/mine'
        const { data } = await http.get(path)
        const list = Array.isArray(data) ? data : []
        const found = list.find((t) => t.id === idNum)
        if (!cancelled) setTicket(found || null)
      } catch {
        if (!cancelled) setTicket(null)
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    if (!Number.isNaN(idNum)) resolveTicket()
    return () => {
      cancelled = true
    }
  }, [ticketId, idNum, isStaff, ticket?.id])

  useEffect(() => {
    if (!idNum || Number.isNaN(idNum)) return
    let cancelled = false
    async function loadComments() {
      setCommentsLoading(true)
      try {
        const { data } = await http.get(`/tickets/${idNum}/comments`)
        if (!cancelled) setComments(Array.isArray(data) ? data : [])
      } catch {
        if (!cancelled) setComments([])
      } finally {
        if (!cancelled) setCommentsLoading(false)
      }
    }
    loadComments()
    return () => {
      cancelled = true
    }
  }, [idNum])

  const attachmentUrls = useMemo(() => {
    const paths = ticket?.attachmentPaths || []
    return paths.map((p) => ({ path: p, url: fileUrl(p) })).filter((x) => x.url)
  }, [ticket])

  const sendComment = async (e) => {
    e.preventDefault()
    const text = newComment.trim()
    if (!text || !idNum) return
    setSubmitting(true)
    try {
      await http.post(`/tickets/${idNum}/comments`, { content: text })
      setNewComment('')
      toast.success('Comment posted.')
      const { data } = await http.get(`/tickets/${idNum}/comments`)
      setComments(Array.isArray(data) ? data : [])
    } catch {
      toast.error('Could not post comment.')
    } finally {
      setSubmitting(false)
    }
  }

  const isMine =
    ticket &&
    user &&
    ticket.requester?.id != null &&
    Number(ticket.requester.id) === Number(user.id)

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <div className="grid gap-6 lg:grid-cols-2">
          <Skeleton className="h-96 rounded-2xl" />
          <Skeleton className="h-96 rounded-2xl" />
        </div>
      </div>
    )
  }

  if (!ticket) {
    return (
      <Card className="py-16 text-center shadow-md">
        <CardContent>
          <p className="text-slate-600 dark:text-slate-400">Ticket not found or you don&apos;t have access.</p>
          <Button className="mt-4" onClick={() => navigate('/tickets')}>
            Back to tickets
          </Button>
        </CardContent>
      </Card>
    )
  }

  const canComment = isMine || isStaff

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-4">
        <Link
          to="/tickets"
          className="inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <ArrowLeft className="h-4 w-4" /> Back to tickets
        </Link>
      </div>

      <div className="grid gap-6 lg:grid-cols-2 lg:items-start">
        <motion.div layout className="space-y-6" initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }}>
          <Card className="overflow-hidden shadow-lg">
            <div className="flex min-h-[200px] flex-col justify-end bg-gradient-to-br from-indigo-600 to-blue-800 p-6 text-white">
              <p className="text-xs font-semibold uppercase tracking-wide text-white/80">Ticket #{ticket.id}</p>
              <h1 className="mt-1 text-2xl font-bold">{ticket.category}</h1>
              <div className="mt-3 flex flex-wrap gap-2">
                <Badge variant={priorityVariant(ticket.priority)} className="!bg-white/20 !text-white">
                  {ticket.priority}
                </Badge>
                <Badge variant="neutral" className="!bg-white/15 !text-white">
                  {ticket.status?.replace('_', ' ')}
                </Badge>
              </div>
            </div>
            <CardContent className="space-y-4">
              <div className="flex flex-wrap gap-4 text-sm text-slate-600 dark:text-slate-400">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-4 w-4" /> {ticket.location}
                </span>
                {ticket.resource?.name && (
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="h-4 w-4" /> {ticket.resource.name}
                  </span>
                )}
              </div>
              <div>
                <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Description</h2>
                <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                  {ticket.description}
                </p>
              </div>
              <div className="flex flex-wrap gap-4 border-t border-slate-100 pt-4 text-sm dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <User className="h-4 w-4 text-slate-400" />
                  <span className="text-slate-700 dark:text-slate-300">{ticket.requester?.fullName}</span>
                </div>
                <div className="flex items-center gap-2">
                  <User className="h-4 w-4 text-slate-400" />
                  <span className="text-slate-700 dark:text-slate-300">
                    Assigned: {ticket.assignedTechnician?.fullName || '—'}
                  </span>
                </div>
              </div>
              {(ticket.resolutionNotes || ticket.rejectionReason) && (
                <div className="rounded-xl bg-slate-50 p-4 text-sm dark:bg-slate-800/80">
                  {ticket.resolutionNotes ? (
                    <p>
                      <strong className="text-emerald-700 dark:text-emerald-400">Resolution:</strong>{' '}
                      {ticket.resolutionNotes}
                    </p>
                  ) : null}
                  {ticket.rejectionReason ? (
                    <p className={ticket.resolutionNotes ? 'mt-2' : ''}>
                      <strong className="text-red-700 dark:text-red-400">Rejection:</strong>{' '}
                      {ticket.rejectionReason}
                    </p>
                  ) : null}
                </div>
              )}
              {attachmentUrls.length > 0 && (
                <div>
                  <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                    <ImageIcon className="h-4 w-4" /> Attachments
                  </h3>
                  <div className="flex flex-wrap gap-3">
                    {attachmentUrls.map(({ path, url }) => {
                      const isPdf = path?.toLowerCase?.().endsWith('.pdf')
                      return (
                        <button
                          key={path}
                          type="button"
                          onClick={() => !isPdf && setZoomSrc(url)}
                          className={cn(
                            'relative overflow-hidden rounded-xl ring-2 ring-transparent transition hover:ring-indigo-400',
                            isPdf && 'cursor-default hover:ring-transparent',
                          )}
                        >
                          {isPdf ? (
                            <a
                              href={url}
                              target="_blank"
                              rel="noreferrer"
                              className="flex h-24 w-28 items-center justify-center bg-slate-100 text-xs font-medium text-indigo-600 dark:bg-slate-800 dark:text-indigo-400"
                            >
                              PDF
                            </a>
                          ) : (
                            <img src={url} alt="" className="h-24 w-28 object-cover" />
                          )}
                        </button>
                      )
                    })}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.08 }}>
          <Card className="shadow-lg">
            <CardHeader>
              <div className="flex items-center gap-2">
                <MessageSquare className="h-5 w-5 text-indigo-600" />
                <CardTitle>Discussion</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {commentsLoading ? (
                <div className="space-y-3">
                  <Skeleton className="h-16 w-full rounded-xl" />
                  <Skeleton className="h-16 w-full rounded-xl" />
                </div>
              ) : (
                <div className="flex max-h-[min(55vh,28rem)] flex-col gap-3 overflow-y-auto rounded-xl bg-slate-50 p-3 dark:bg-slate-900/60">
                  {!comments.length ? (
                    <p className="py-8 text-center text-sm text-slate-500">No comments yet.</p>
                  ) : (
                    comments.map((c, i) => {
                      const mine = user && c.author?.id != null && Number(c.author.id) === Number(user.id)
                      return (
                        <motion.div
                          key={c.id}
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: i * 0.03 }}
                          className={cn('flex', mine ? 'justify-end' : 'justify-start')}
                        >
                          <div
                            className={cn(
                              'max-w-[90%] rounded-2xl px-4 py-3 text-sm shadow-sm',
                              mine
                                ? 'rounded-br-md bg-indigo-600 text-white'
                                : 'rounded-bl-md border border-slate-200 bg-white text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100',
                            )}
                          >
                            <p className="text-xs font-semibold opacity-90">
                              {c.author?.fullName || 'User'}
                              {c.createdAt
                                ? ` · ${new Date(c.createdAt).toLocaleString()}`
                                : ''}
                            </p>
                            <p className="mt-1 whitespace-pre-wrap">{c.content}</p>
                          </div>
                        </motion.div>
                      )
                    })
                  )}
                </div>
              )}

              {canComment ? (
                <form onSubmit={sendComment} className="space-y-2 border-t border-slate-100 pt-4 dark:border-slate-800">
                  <label className="text-xs font-medium text-slate-600 dark:text-slate-400">Add comment</label>
                  <textarea
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    rows={3}
                    placeholder="Reply in thread…"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  />
                  <Button type="submit" disabled={submitting || !newComment.trim()}>
                    Send
                  </Button>
                </form>
              ) : (
                <p className="text-sm text-slate-500">You can view this thread; commenting is limited to participants.</p>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>

      <AnimatePresence>
        {zoomSrc && (
          <motion.div
            className="fixed inset-0 z-[110] flex items-center justify-center bg-black/80 p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setZoomSrc(null)}
            role="presentation"
          >
            <motion.button
              type="button"
              className="absolute right-4 top-4 rounded-full bg-white/10 p-2 text-white hover:bg-white/20"
              onClick={() => setZoomSrc(null)}
              aria-label="Close"
            >
              <X className="h-6 w-6" />
            </motion.button>
            <motion.img
              src={zoomSrc}
              alt=""
              className="max-h-[90vh] max-w-full rounded-lg object-contain shadow-2xl"
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
