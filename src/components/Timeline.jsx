import { CircleCheck, MessageSquareWarning, TriangleAlert, Wrench } from 'lucide-react'
import { CATEGORY_BY_ID, SEVERITY_BY_ID, TYPE_BY_ID } from '../lib/constants'
import { formatDateTime, formatDuration, formatKm, formatMoney, formatRelative } from '../lib/format'
import { partsCost } from '../lib/selectors'

function LogItem({ log }) {
  const entries = log.entries || []
  const parts = log.parts_used || []
  const cost = partsCost(parts)

  return (
    <div className="card p-3.5">
      <div className="flex items-start gap-3">
        <div className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-brand-500/15 text-brand-600 ring-1 ring-brand-500/25 dark:text-brand-300">
          <Wrench size={17} />
        </div>
        <div className="min-w-0 flex-1">
          {entries.length > 0 ? (
            <ul className="space-y-2">
              {entries.map((entry, i) => {
                const type = TYPE_BY_ID[entry.type]
                const cat = CATEGORY_BY_ID[entry.category]
                return (
                  <li key={i}>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {type && (
                        <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ${type.badge}`}>
                          {type.label}
                        </span>
                      )}
                      <span className="rounded-full bg-surface-2 px-2 py-0.5 text-[11px] font-semibold text-muted ring-1 ring-line">
                        {cat?.short || entry.category}
                      </span>
                    </div>
                    {entry.description && <p className="mt-1 text-sm text-ink">{entry.description}</p>}
                  </li>
                )
              })}
            </ul>
          ) : (
            <p className="text-sm text-ink">Intervention enregistrée.</p>
          )}

          {log.diagnostic && (
            <p className="mt-1.5 rounded-lg bg-surface-2 px-2.5 py-1.5 text-[13px] text-muted ring-1 ring-line">
              <span className="font-semibold text-ink">Diagnostic : </span>
              {log.diagnostic}
            </p>
          )}

          {parts.length > 0 && (
            <ul className="mt-2 space-y-0.5">
              {parts.map((p, i) => (
                <li key={i} className="flex justify-between font-mono text-[11px] text-muted">
                  <span className="truncate">
                    {p.qty && Number(p.qty) !== 1 ? `${p.qty}× ` : ''}
                    {p.name}
                  </span>
                  <span className="shrink-0 pl-2">{formatMoney(Number(p.qty || 1) * Number(p.unit_cost || 0))}</span>
                </li>
              ))}
            </ul>
          )}

          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] text-subtle">
            <span>{formatDateTime(log.date)}</span>
            <span>· {formatRelative(log.date)}</span>
            <span>· {formatKm(log.odometer_at_service)} km</span>
            {log.labor_minutes > 0 && <span>· {formatDuration(log.labor_minutes)}</span>}
            {cost > 0 && <span>· {formatMoney(cost)} de pièces</span>}
            {log.technician && <span>· {log.technician}</span>}
          </div>
        </div>
      </div>
    </div>
  )
}

function TicketItem({ ticket, onToggleResolved }) {
  const sev = SEVERITY_BY_ID[ticket.severity]
  const resolved = ticket.resolved

  return (
    <div className={`card p-3.5 ${resolved ? 'opacity-60' : ''}`}>
      <div className="flex items-start gap-3">
        <div
          className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl"
          style={{ backgroundColor: `${sev.hex}1f`, color: sev.hex }}
        >
          <TriangleAlert size={17} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ${sev.badge}`}>
              {sev.label}
            </span>
            <span className="rounded-full bg-surface-2 px-2 py-0.5 text-[11px] font-semibold text-muted ring-1 ring-line">
              Signalement
            </span>
            {resolved && (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[11px] font-semibold text-emerald-600 ring-1 ring-emerald-500/30 dark:text-emerald-300">
                <CircleCheck size={11} /> Résolu
              </span>
            )}
          </div>

          <p className="mt-1.5 text-sm text-ink">
            <MessageSquareWarning size={13} className="mr-1 inline align-[-2px] text-subtle" />
            {ticket.note}
          </p>

          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] text-subtle">
            <span>{formatDateTime(ticket.date)}</span>
            <span>· {formatRelative(ticket.date)}</span>
            {ticket.reporter && <span>· {ticket.reporter}</span>}
          </div>

          {onToggleResolved && (
            <button
              type="button"
              onClick={() => onToggleResolved(ticket.id, !resolved)}
              className={`btn mt-2.5 w-full py-2 text-xs ${resolved ? 'btn-ghost' : 'btn-primary'}`}
            >
              {resolved ? 'Rouvrir le signalement' : 'Marquer comme résolu'}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

/** Chronologie unifiée : interventions + signalements, du plus récent au plus ancien. */
export default function Timeline({ items, onToggleTicket }) {
  if (!items.length) return null
  return (
    <div className="space-y-2.5">
      {items.map((item) =>
        item.kind === 'log' ? (
          <LogItem key={item.id} log={item} />
        ) : (
          <TicketItem key={item.id} ticket={item} onToggleResolved={onToggleTicket} />
        )
      )}
    </div>
  )
}
