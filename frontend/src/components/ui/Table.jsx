import { cn } from '../../lib/cn'

export function Table({ className, children, ...props }) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-700">
      <table className={cn('w-full min-w-[640px] text-left text-sm', className)} {...props}>
        {children}
      </table>
    </div>
  )
}

export function THead({ className, children }) {
  return (
    <thead
      className={cn(
        'border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-400',
        className,
      )}
    >
      {children}
    </thead>
  )
}

export function TBody({ className, children }) {
  return <tbody className={cn('divide-y divide-slate-100 dark:divide-slate-800', className)}>{children}</tbody>
}

export function TR({ className, children, ...props }) {
  return (
    <tr
      className={cn(
        'transition-colors hover:bg-slate-50/80 dark:hover:bg-slate-800/40',
        className,
      )}
      {...props}
    >
      {children}
    </tr>
  )
}

export function TH({ className, children }) {
  return (
    <th className={cn('px-4 py-3 font-semibold', className)} scope="col">
      {children}
    </th>
  )
}

export function TD({ className, children, colSpan }) {
  return (
    <td className={cn('px-4 py-3 align-middle text-slate-700 dark:text-slate-200', className)} colSpan={colSpan}>
      {children}
    </td>
  )
}
