import { STATUSES } from '../lib/constants'

/** Barre segmentée + légende : répartition de la flotte par statut. */
export default function StatusDistribution({ statusCounts, total }) {
  const items = STATUSES.map((s) => ({ ...s, count: statusCounts?.[s.id] || 0 }))
  const safeTotal = total || 1

  return (
    <div className="card p-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-ink">Répartition par statut</h3>
        <span className="font-mono text-xs text-subtle">{total} véhicule(s)</span>
      </div>

      <div className="mt-3 flex h-3 overflow-hidden rounded-full bg-surface-2 ring-1 ring-line">
        {items.map((s) =>
          s.count > 0 ? (
            <div
              key={s.id}
              className={s.bar}
              style={{ width: `${(s.count / safeTotal) * 100}%` }}
              title={`${s.label} : ${s.count}`}
            />
          ) : null
        )}
      </div>

      <div className="mt-3 grid grid-cols-3 gap-2">
        {items.map((s) => (
          <div key={s.id} className="flex items-center gap-1.5">
            <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${s.bar}`} />
            <div className="min-w-0">
              <div className="truncate text-[11px] text-muted">{s.label}</div>
              <div className="font-mono text-sm font-bold text-ink">{s.count}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
