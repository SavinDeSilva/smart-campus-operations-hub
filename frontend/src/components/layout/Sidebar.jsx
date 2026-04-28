import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  Building2,
  CalendarCheck,
  Ticket,
  Bell,
  Shield,
} from 'lucide-react'
import { useAuth } from '../../auth/AuthContext'
import { cn } from '../../lib/cn'

const linkBase =
  'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors'

export default function Sidebar() {
  const { user } = useAuth()
  const isAdmin = user?.roles?.includes('ADMIN')
  const isTech = user?.roles?.includes('TECHNICIAN')
  const showNotifications = !isAdmin && !isTech

  return (
    <aside className="sticky top-0 z-40 flex h-screen w-64 shrink-0 flex-col border-r border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
      <div className="flex h-16 items-center gap-2 border-b border-slate-100 px-5 dark:border-slate-800">
        <img src="/logo.png" alt="Smart Campus logo" className="h-10 w-10 rounded-xl object-cover shadow-md" />
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">Smart Campus</p>
          <p className="truncate text-xs text-slate-500 dark:text-slate-400">Operations Hub</p>
        </div>
      </div>
      <nav className="flex-1 space-y-1 overflow-y-auto p-3" aria-label="Main">
        <NavLink
          to="/dashboard"
          className={({ isActive }) =>
            cn(
              linkBase,
              isActive
                ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-300'
                : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800',
            )
          }
          end
        >
          <LayoutDashboard className="h-5 w-5 shrink-0 opacity-80" />
          Dashboard
        </NavLink>
        <NavLink
          to="/resources"
          className={({ isActive }) =>
            cn(
              linkBase,
              isActive
                ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-300'
                : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800',
            )
          }
        >
          <Building2 className="h-5 w-5 shrink-0 opacity-80" />
          Resources
        </NavLink>
        <NavLink
          to="/bookings"
          className={({ isActive }) =>
            cn(
              linkBase,
              isActive
                ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-300'
                : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800',
            )
          }
        >
          <CalendarCheck className="h-5 w-5 shrink-0 opacity-80" />
          Bookings
        </NavLink>
        <NavLink
          to="/tickets"
          className={({ isActive }) =>
            cn(
              linkBase,
              isActive
                ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-300'
                : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800',
            )
          }
        >
          <Ticket className="h-5 w-5 shrink-0 opacity-80" />
          Tickets
        </NavLink>
        {showNotifications && (
          <NavLink
            to="/notifications"
            className={({ isActive }) =>
              cn(
                linkBase,
                isActive
                  ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-300'
                  : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800',
              )
            }
          >
            <Bell className="h-5 w-5 shrink-0 opacity-80" />
            Notifications
          </NavLink>
        )}
        {isAdmin && (
          <NavLink
            to="/admin"
            className={({ isActive }) =>
              cn(
                linkBase,
                isActive
                  ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-300'
                  : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800',
              )
            }
          >
            <Shield className="h-5 w-5 shrink-0 opacity-80" />
            Admin
          </NavLink>
        )}
      </nav>
      <div className="border-t border-slate-100 p-4 dark:border-slate-800">
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Signed in as <span className="font-medium text-slate-700 dark:text-slate-200">{user?.fullName}</span>
        </p>
        <p className="mt-1 truncate text-[11px] uppercase tracking-wide text-slate-400">
          {user?.roles?.join(' · ') || 'USER'}
        </p>
      </div>
    </aside>
  )
}
