import { ChevronRight, Gauge, MessageSquareWarning, ShieldAlert } from 'lucide-react'
import { Link } from 'react-router-dom'
import StatusBadge from './StatusBadge'
import { formatKm } from '../lib/format'

/** Carte triporteur du tableau de bord flotte. */
export default function VehicleCard({ vehicle, alerts, openTickets }) {
  const due = alerts?.due?.length || 0
  const soon = alerts?.soon?.length || 0

  return (
    <Link
      to={`/vehicle/${vehicle.id}`}
      className="card flex items-center gap-3 p-3.5 transition active:scale-[0.99]"
    >
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-base font-bold text-slate-100">{vehicle.id}</span>
          <StatusBadge status={vehicle.status} />
          {openTickets > 0 && (
            <span className="inline-flex items-center gap-1 rounded-full bg-red-500/15 px-2 py-0.5 text-[11px] font-semibold text-red-300 ring-1 ring-red-500/30">
              <MessageSquareWarning size={12} /> {openTickets}
            </span>
          )}
        </div>

        <p className="mt-1 truncate text-sm text-slate-300">{vehicle.name || vehicle.plate}</p>
        <p className="truncate text-xs text-slate-500">{vehicle.brand_model}</p>

        <div className="mt-2 flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 font-mono text-xs text-slate-400">
            <Gauge size={13} /> {formatKm(vehicle.odometer_km)} km
          </span>
          {due > 0 && (
            <span className="inline-flex items-center gap-1 rounded-full bg-red-500/15 px-2 py-0.5 text-[11px] font-semibold text-red-300 ring-1 ring-red-500/30">
              <ShieldAlert size={12} /> {due} entretien{due > 1 ? 's' : ''} en retard
            </span>
          )}
          {due === 0 && soon > 0 && (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2 py-0.5 text-[11px] font-semibold text-amber-300 ring-1 ring-amber-500/30">
              <ShieldAlert size={12} /> {soon} à prévoir
            </span>
          )}
        </div>
      </div>

      <ChevronRight size={20} className="shrink-0 text-slate-600" />
    </Link>
  )
}
