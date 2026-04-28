import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import { Building2, Filter, MapPin, Users } from 'lucide-react'
import http from '../api/http'
import { useAuth } from '../auth/AuthContext'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Badge } from '../components/ui/Badge'
import { cn } from '../lib/cn'

const defaultResource = {
  name: '',
  type: '',
  capacity: 1,
  location: '',
  imagePath: '',
  availability: true,
  status: 'ACTIVE',
  availableFrom: '08:00',
  availableTo: '18:00',
}

function resourceGradient(type) {
  const t = (type || '').toUpperCase()
  if (t.includes('LAB')) return 'from-cyan-500 to-blue-600'
  if (t.includes('ROOM')) return 'from-indigo-500 to-violet-600'
  if (t.includes('EQUIP')) return 'from-amber-500 to-orange-600'
  return 'from-slate-500 to-slate-700'
}

function resourceImageUrl(imagePath) {
  if (!imagePath) return ''
  const encoded = String(imagePath)
    .split('/')
    .filter(Boolean)
    .map((part) => encodeURIComponent(part))
    .join('/')
  return `/api/files/${encoded}`
}

export default function ResourcesPage() {
  const { user } = useAuth()
  const [filters, setFilters] = useState({ type: '', minCapacity: '', location: '' })
  const [resources, setResources] = useState([])
  const [form, setForm] = useState(defaultResource)
  const [resourceImageFile, setResourceImageFile] = useState(null)
  const [editingId, setEditingId] = useState(null)
  const [loading, setLoading] = useState(true)

  const load = async () => {
    setLoading(true)
    try {
      const { data } = await http.get('/resources', { params: filters })
      setResources(Array.isArray(data) ? data : [])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const isAdmin = user?.roles?.includes('ADMIN')

  const submit = async (e) => {
    e.preventDefault()
    try {
      let imagePath = form.imagePath
      if (resourceImageFile) {
        const body = new FormData()
        body.append('file', resourceImageFile)
        const { data } = await http.post('/resources/image', body)
        imagePath = data?.path || ''
      }
      const payload = { ...form, imagePath, capacity: Number(form.capacity) }
      if (editingId) {
        await http.put(`/resources/${editingId}`, payload)
        toast.success('Resource updated.')
      } else {
        await http.post('/resources', payload)
        toast.success('Resource created.')
      }
      setForm(defaultResource)
      setResourceImageFile(null)
      setEditingId(null)
      await load()
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        err?.response?.data?.data?.message ||
        err?.message ||
        'Could not save resource.'
      toast.error(typeof msg === 'string' ? msg : 'Could not save resource.')
    }
  }

  const startEdit = (resource) => {
    setEditingId(resource.id)
    setResourceImageFile(null)
    setForm({
      name: resource.name || '',
      type: resource.type || '',
      capacity: resource.capacity ?? 1,
      location: resource.location || '',
      imagePath: resource.imagePath || '',
      availability: Boolean(resource.availability),
      status: resource.status || 'ACTIVE',
      availableFrom: resource.availableFrom ? String(resource.availableFrom).slice(0, 5) : '08:00',
      availableTo: resource.availableTo ? String(resource.availableTo).slice(0, 5) : '18:00',
    })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const cancelEdit = () => {
    setEditingId(null)
    setResourceImageFile(null)
    setForm(defaultResource)
  }

  const remove = async (id) => {
    if (!window.confirm('Delete this resource?')) return
    try {
      await http.delete(`/resources/${id}`)
      if (editingId === id) {
        cancelEdit()
      }
      toast.success('Resource deleted.')
      await load()
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        err?.response?.data?.data?.message ||
        err?.message ||
        'Could not delete resource.'
      toast.error(typeof msg === 'string' ? msg : 'Could not delete resource.')
    }
  }

  const typesInData = useMemo(() => {
    const s = new Set(resources.map((r) => r.type).filter(Boolean))
    return [...s].sort()
  }, [resources])

  const filteredCards = useMemo(() => {
    return resources.filter((r) => {
      if (filters.type && r.type !== filters.type) return false
      if (filters.minCapacity && Number(r.capacity) < Number(filters.minCapacity)) return false
      if (filters.location?.trim()) {
        const q = filters.location.toLowerCase()
        if (!(r.location || '').toLowerCase().includes(q)) return false
      }
      return true
    })
  }, [resources, filters])

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
          Facilities & resources
        </h1>
        <p className="mt-2 max-w-3xl text-slate-600 dark:text-slate-400">
          {isAdmin
            ? 'Maintain halls, labs, rooms, and equipment. Campus users browse and filter the catalogue.'
            : 'Browse bookable campus spaces — filter by type, capacity, and location.'}
        </p>
      </div>

      <Card className="shadow-md">
        <CardHeader>
          <div className="flex flex-wrap items-center gap-2">
            <Filter className="h-5 w-5 text-indigo-600" />
            <CardTitle>Filters</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:items-end">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-slate-400">
                Resource type
              </label>
              <select
                value={filters.type}
                onChange={(e) => setFilters({ ...filters, type: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              >
                <option value="">All types</option>
                {typesInData.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-slate-400">
                Min. capacity
              </label>
              <input
                type="number"
                min={0}
                placeholder="e.g. 30"
                value={filters.minCapacity}
                onChange={(e) => setFilters({ ...filters, minCapacity: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-slate-400">
                Location contains
              </label>
              <input
                placeholder="Building / floor"
                value={filters.location}
                onChange={(e) => setFilters({ ...filters, location: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </div>
            <Button type="button" onClick={load} className="w-full sm:w-auto">
              Apply filters
            </Button>
          </div>
        </CardContent>
      </Card>

      {isAdmin && (
        <Card className="shadow-md">
          <CardHeader>
            <CardTitle>{editingId ? `Edit resource #${editingId}` : 'Create resource'}</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-600">Name</label>
                <input
                  placeholder="Main Lecture Hall"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-600">Type</label>
                <input
                  placeholder="ROOM / LAB / EQUIPMENT"
                  value={form.type}
                  onChange={(e) => setForm({ ...form, type: e.target.value })}
                  required
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-600">Capacity</label>
                <input
                  type="number"
                  value={form.capacity}
                  onChange={(e) => setForm({ ...form, capacity: e.target.value })}
                  required
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-600">Location</label>
                <input
                  placeholder="Building B — 2F"
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                  required
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-600">Resource image (optional)</label>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => setResourceImageFile(e.target.files?.[0] ?? null)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm file:mr-3 file:rounded-md file:border-0 file:bg-indigo-50 file:px-3 file:py-1.5 file:text-indigo-700 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-600">Status</label>
                <select
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                >
                  <option>ACTIVE</option>
                  <option>OUT_OF_SERVICE</option>
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-600">Available from</label>
                <input
                  type="time"
                  value={form.availableFrom}
                  onChange={(e) => setForm({ ...form, availableFrom: e.target.value })}
                  required
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-600">Available to</label>
                <input
                  type="time"
                  value={form.availableTo}
                  onChange={(e) => setForm({ ...form, availableTo: e.target.value })}
                  required
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
              </div>
              <div className="flex items-end sm:col-span-2 lg:col-span-3">
                <div className="flex flex-wrap gap-2">
                  <Button type="submit">{editingId ? 'Update resource' : 'Create resource'}</Button>
                  {editingId && (
                    <Button type="button" variant="secondary" onClick={cancelEdit}>
                      Cancel edit
                    </Button>
                  )}
                </div>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <div>
        <h2 className="mb-4 text-lg font-semibold text-slate-900 dark:text-white">Catalogue</h2>
        {loading ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-64 animate-pulse rounded-2xl bg-slate-200 dark:bg-slate-800" />
            ))}
          </div>
        ) : !filteredCards.length ? (
          <Card className="border-dashed py-16 text-center shadow-none">
            <Building2 className="mx-auto mb-4 h-12 w-12 text-slate-300 dark:text-slate-600" />
            <p className="text-slate-600 dark:text-slate-400">No resources match these filters.</p>
          </Card>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {filteredCards.map((r, idx) => (
              <motion.div
                key={r.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                whileHover={{ scale: 1.02, y: -2 }}
                className="h-full"
              >
                <Card className="h-full overflow-hidden shadow-md transition-shadow hover:shadow-xl">
                  <div
                    className={cn(
                      'relative flex h-36 items-end p-5 text-white',
                      !r.imagePath && 'bg-gradient-to-br',
                      !r.imagePath && resourceGradient(r.type),
                    )}
                    style={
                      r.imagePath
                        ? {
                            backgroundImage: `linear-gradient(rgba(15,23,42,0.45), rgba(15,23,42,0.45)), url("${resourceImageUrl(r.imagePath)}")`,
                            backgroundSize: 'cover',
                            backgroundPosition: 'center',
                          }
                        : undefined
                    }
                  >
                    <Building2 className="absolute right-4 top-4 h-16 w-16 opacity-25" aria-hidden />
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-white/90">#{r.id}</p>
                      <h3 className="text-lg font-bold leading-tight">{r.name}</h3>
                    </div>
                  </div>
                  <CardContent className="space-y-3">
                    <div className="flex flex-wrap gap-2">
                      <Badge variant="primary">{r.type}</Badge>
                      <Badge variant={r.status === 'ACTIVE' ? 'success' : 'danger'}>{r.status}</Badge>
                    </div>
                    <div className="flex flex-wrap gap-4 text-sm text-slate-600 dark:text-slate-400">
                      <span className="inline-flex items-center gap-1.5">
                        <Users className="h-4 w-4 shrink-0" />
                        Capacity {r.capacity}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="h-4 w-4 shrink-0" />
                        {r.location}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500">
                      Hours:{' '}
                      {r.availableFrom != null && r.availableTo != null
                        ? `${r.availableFrom} – ${r.availableTo}`
                        : '—'}
                    </p>
                    {isAdmin && (
                      <div className="flex gap-2 pt-1">
                        <Button size="sm" type="button" onClick={() => startEdit(r)}>
                          Edit
                        </Button>
                        <Button size="sm" type="button" variant="danger" onClick={() => remove(r.id)}>
                          Delete
                        </Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
