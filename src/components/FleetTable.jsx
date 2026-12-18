import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowDown, ArrowUp, ChevronsUpDown, Gauge, MessageSquareWarning, ShieldAlert } from 'lucide-react'
import StatusBadge from './StatusBadge'
import TagPill from './TagPill'
import SitePill from './SitePill'
import { formatKm } from '../lib/format'

const STATUS_ORDER = { immobilise: 0, a_surveiller: 1, operationnel: 2 }

const COLUMNS = [
  { id: 'id', label: 'ID' },
  { id: 'name', label: 'Véhicule' },
  { id: 'site', label: 'Site' },
  { id: 'status', label: 'Statut' },
  { id: 'odometer_km', label: 'Km', align: 'right' },
  { id: 'alerts', label: 'Alertes' },
  { id: 'tickets', label: 'Sig.', align: 'right' },
  { id: 'tags', label: 'Étiquettes' }
]

function valueFor(entry, key) {
  const { vehicle, alerts, openTickets } = entry
  switch (key) {
    case 'id':
      return vehicle.id
    case 'name':
      return (vehicle.name || vehicle.plate || '').toLowerCase()
    case 'site':
      return (vehicle.site || '').toLowerCase()
    case 'status':
      return STATUS_ORDER[vehicle.status] ?? 3
    case 'odometer_km':
      return Number(vehicle.odometer_km || 0)
    case 'alerts':
      return alerts.due.length * 1000 + alerts.soon.length
    case 'tickets':
      return openTickets
    case 'tags':
      return (vehicle.tags || []).join(',').toLowerCase()
    default:
      return ''
  }
}

/** Tableau triable de la flotte — usage analytique sur écran PC. */
export default function FleetTable({ entries }) {
  const [sort, setSort] = useState({ key: 'alerts', dir: 'desc' })

  const rows = useMemo(() => {
    const copy = [...entries]
    copy.sort((a, b) => {
      const va = valueFor(a, sort.key)
      const vb = valueFor(b, sort.key)
      let cmp
      if (typeof va === 'number' && typeof vb === 'number') cmp = va - vb
      else cmp = String(va).localeCompare(String(vb), 'fr')
      return sort.dir === 'asc' ? cmp : -cmp
    })
    return copy
  }, [entries, sort])

  const toggle = (key) =>
    setSort((s) => (s.key === key ? { key, dir: s.dir === 'asc' ? 'desc' : 'asc' } : { key, dir: 'desc' }))

  return (
    <div className="card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="border-b border-line bg-surface-2/60 text-left">
              {COLUMNS.map((col) => {
                const active = sort.key === col.id
                const Icon = !active ? ChevronsUpDown : sort.dir === 'asc' ? ArrowUp : ArrowDown
                return (
                  <th key={col.id} className="px-3 py-2.5 font-medium">
                    <button
                      type="button"
                      onClick={() => toggle(col.id)}
                      className={`inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wide transition hover:text-ink ${
                        col.align === 'right' ? 'w-full justify-end' : ''
                      } ${active ? 'text-ink' : 'text-subtle'}`}
                    >
                      {col.label}
                      <Icon size={12} className={active ? 'text-brand-500' : 'text-subtle'} />
                    </button>
                  </th>
                )
              })}
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map(({ vehicle, alerts, openTickets }) => {
              const due = alerts.due.length
              const soon = alerts.soon.length
              return (
                <tr key={vehicle.id} className="group transition hover:bg-surface-2/50">
                  <td className="px-3 py-2.5">
                    <Link to={`/vehicle/${vehicle.id}`} className="font-mono font-bold text-ink hover:text-brand-600 dark:hover:text-brand-400">
                      {vehicle.id}
                    </Link>
                  </td>
                  <td className="max-w-[220px] px-3 py-2.5">
                    <Link to={`/vehicle/${vehicle.id}`} className="block truncate text-ink hover:text-brand-600 dark:hover:text-brand-400">
                      {vehicle.name || vehicle.plate}
                    </Link>
                    <span className="block truncate text-xs text-subtle">{vehicle.brand_model}</span>
                  </td>
                  <td className="px-3 py-2.5">
                    {vehicle.site ? (
                      <SitePill site={vehicle.site} />
                    ) : (
                      <span className="text-xs text-subtle">—</span>
                    )}
                  </td>
                  <td className="px-3 py-2.5">
                    <StatusBadge status={vehicle.status} />
                  </td>
                  <td className="px-3 py-2.5 text-right font-mono text-muted">{formatKm(vehicle.odometer_km)}</td>
                  <td className="px-3 py-2.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {due > 0 && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-red-500/15 px-2 py-0.5 text-[11px] font-semibold text-red-600 ring-1 ring-red-500/30 dark:text-red-300">
                          <ShieldAlert size={11} /> {due}
                        </span>
                      )}
                      {soon > 0 && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2 py-0.5 text-[11px] font-semibold text-amber-600 ring-1 ring-amber-500/30 dark:text-amber-300">
                          <ShieldAlert size={11} /> {soon}
                        </span>
                      )}
                      {due === 0 && soon === 0 && <span className="text-xs text-subtle">—</span>}
                    </div>
                  </td>
                  <td className="px-3 py-2.5 text-right">
                    {openTickets > 0 ? (
                      <span className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-red-600 dark:text-red-300">
                        <MessageSquareWarning size={12} /> {openTickets}
                      </span>
                    ) : (
                      <span className="text-xs text-subtle">—</span>
                    )}
                  </td>
                  <td className="px-3 py-2.5">
                    {(vehicle.tags || []).length > 0 ? (
                      <div className="flex flex-wrap gap-1">
                        {vehicle.tags.map((t) => (
                          <TagPill key={t} tag={t} icon={false} />
                        ))}
                      </div>
                    ) : (
                      <span className="text-xs text-subtle">—</span>
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {rows.length === 0 && (
        <div className="flex items-center justify-center gap-2 px-4 py-10 text-sm text-subtle">
          <Gauge size={16} /> Aucun véhicule à afficher
        </div>
      )}
    </div>
  )
}
