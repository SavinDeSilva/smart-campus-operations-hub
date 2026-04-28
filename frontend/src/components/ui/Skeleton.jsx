import { cn } from '../../lib/cn'

export function Skeleton({ className }) {
  return (
    <div
      className={cn(
        'animate-pulse rounded-xl bg-slate-200/80 dark:bg-slate-700/80',
        className,
      )}
    />
  )
}

export function SkeletonCard() {
  return (
    <div className="rounded-2xl border border-slate-200 p-5 dark:border-slate-700">
      <Skeleton className="mb-3 h-4 w-1/3" />
      <Skeleton className="h-8 w-2/3" />
    </div>
  )
}
