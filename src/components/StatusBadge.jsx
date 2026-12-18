import { STATUS_BY_ID } from '../lib/constants'

export default function StatusBadge({ status, withDot = true, className = '' }) {
  const meta = STATUS_BY_ID[status] || STATUS_BY_ID.operationnel
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ${meta.badge} ${className}`}
    >
      {withDot && <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />}
      {meta.label}
    </span>
  )
}
