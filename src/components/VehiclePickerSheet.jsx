import { Gauge } from 'lucide-react'
import Sheet from './Sheet'
import StatusBadge from './StatusBadge'
import { formatKm } from '../lib/format'

/** Sélection du triporteur (utilisée par le bouton d'action central). */
export default function VehiclePickerSheet({ open, onClose, vehicles, onPick }) {
  return (
    <Sheet open={open} onClose={onClose} title="Quel triporteur ?" subtitle="Sélectionne le véhicule concerné">
      <div className="space-y-2">
        {vehicles.map((v) => (
          <button
            key={v.id}
            type="button"
            onClick={() => onPick(v.id)}
            className="flex w-full items-center gap-3 rounded-xl bg-surface-2 p-3 text-left ring-1 ring-line transition hover:ring-brand-500/40 active:scale-[0.99]"
          >
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className="font-mono text-sm font-bold text-ink">{v.id}</span>
                <StatusBadge status={v.status} />
              </div>
              <p className="mt-0.5 truncate text-xs text-muted">
                {v.name} · {v.brand_model}
              </p>
            </div>
            <span className="inline-flex shrink-0 items-center gap-1 font-mono text-xs text-muted">
              <Gauge size={14} /> {formatKm(v.odometer_km)}
            </span>
          </button>
        ))}
      </div>
    </Sheet>
  )
}
