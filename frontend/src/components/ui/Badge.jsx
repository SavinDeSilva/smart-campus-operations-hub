import { cn } from '../../lib/cn'

const variants = {
  default:
    'bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-200',
  primary:
    'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/60 dark:text-indigo-200',
  success:
    'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-200',
  warning:
    'bg-orange-100 text-orange-900 dark:bg-orange-900/40 dark:text-orange-200',
  danger:
    'bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-200',
  neutral:
    'bg-slate-200 text-slate-700 dark:bg-slate-600 dark:text-slate-100',
}

export function Badge({ className, variant = 'default', children, ...props }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wide',
        variants[variant],
        className,
      )}
      {...props}
    >
      {children}
    </span>
  )
}
