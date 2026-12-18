import { CircleCheckBig, ShieldAlert, TriangleAlert } from 'lucide-react'
import { CATEGORY_BY_ID } from '../lib/constants'
import { formatKm } from '../lib/format'

const LEVEL_STYLES = {
  ok: { bar: 'bg-emerald-500', text: 'text-emerald-600 dark:text-emerald-300', icon: CircleCheckBig, label: 'OK' },
  soon: { bar: 'bg-amber-500', text: 'text-amber-600 dark:text-amber-300', icon: TriangleAlert, label: 'À prévoir' },
  due: { bar: 'bg-red-500', text: 'text-red-600 dark:text-red-300', icon: ShieldAlert, label: 'En retard' }
}

/**
 * Alertes préventives : km parcourus depuis la dernière intervention
 * comparés à l'intervalle recommandé par catégorie.
 */
export default function PreventiveAlerts({ statuses }) {
  const sorted = [...statuses].sort((a, b) => b.ratio - a.ratio)

  return (
    <div className="card divide-y divide-line">
      {sorted.map((s) => {
        const style = LEVEL_STYLES[s.level]
        const Icon = style.icon
        const pct = Math.min(100, Math.round(s.ratio * 100))
        const cat = CATEGORY_BY_ID[s.id]

        return (
          <div key={s.id} className="p-3.5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-2">
                <Icon size={16} className={style.text} />
                <span className="truncate text-sm font-semibold text-ink">{cat?.label || s.label}</span>
              </div>
              <span className={`shrink-0 text-[11px] font-semibold ${style.text}`}>{style.label}</span>
            </div>

            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-surface-2">
              <div className={`h-full rounded-full ${style.bar}`} style={{ width: `${pct}%` }} />
            </div>

            <div className="mt-1.5 flex items-center justify-between font-mono text-[11px] text-subtle">
              <span>
                {formatKm(s.kmSince)} / {formatKm(s.intervalKm)} km
              </span>
              <span>
                {s.lastDate ? `Dern. ${new Date(s.lastDate).toLocaleDateString('fr-FR')}` : 'Jamais'}
              </span>
            </div>
          </div>
        )
      })}
    </div>
  )
}
