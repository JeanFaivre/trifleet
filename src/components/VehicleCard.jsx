import { ChevronRight, Gauge, MessageSquareWarning, ShieldAlert } from 'lucide-react'
import { Link } from 'react-router-dom'
import StatusBadge from './StatusBadge'
import TagPill from './TagPill'
import SitePill from './SitePill'
import { formatKm } from '../lib/format'

/** Carte triporteur du tableau de bord flotte. */
export default function VehicleCard({ vehicle, alerts, openTickets }) {
  const due = alerts?.due?.length || 0
  const soon = alerts?.soon?.length || 0

  return (
    <Link
      to={`/vehicle/${vehicle.id}`}
      className="card flex items-center gap-3 p-3.5 transition hover:ring-brand-500/40 active:scale-[0.99]"
    >
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-base font-bold text-ink">{vehicle.id}</span>
          <StatusBadge status={vehicle.status} />
          <SitePill site={vehicle.site} />
          {openTickets > 0 && (
            <span className="inline-flex items-center gap-1 rounded-full bg-red-500/15 px-2 py-0.5 text-[11px] font-semibold text-red-600 ring-1 ring-red-500/30 dark:text-red-300">
              <MessageSquareWarning size={12} /> {openTickets}
            </span>
          )}
        </div>

        <p className="mt-1 truncate text-sm text-muted">{vehicle.name || vehicle.plate}</p>
        <p className="truncate text-xs text-subtle">{vehicle.brand_model}</p>

        {(vehicle.tags || []).length > 0 && (
          <div className="mt-1.5 flex flex-wrap gap-1">
            {vehicle.tags.slice(0, 4).map((t) => (
              <TagPill key={t} tag={t} icon={false} />
            ))}
            {vehicle.tags.length > 4 && (
              <span className="text-[11px] text-subtle">+{vehicle.tags.length - 4}</span>
            )}
          </div>
        )}

        <div className="mt-2 flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 font-mono text-xs text-muted">
            <Gauge size={13} /> {formatKm(vehicle.odometer_km)} km
          </span>
          {due > 0 && (
            <span className="inline-flex items-center gap-1 rounded-full bg-red-500/15 px-2 py-0.5 text-[11px] font-semibold text-red-600 ring-1 ring-red-500/30 dark:text-red-300">
              <ShieldAlert size={12} /> {due} entretien{due > 1 ? 's' : ''} en retard
            </span>
          )}
          {due === 0 && soon > 0 && (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2 py-0.5 text-[11px] font-semibold text-amber-600 ring-1 ring-amber-500/30 dark:text-amber-300">
              <ShieldAlert size={12} /> {soon} à prévoir
            </span>
          )}
        </div>
      </div>

      <ChevronRight size={20} className="shrink-0 text-subtle" />
    </Link>
  )
}
