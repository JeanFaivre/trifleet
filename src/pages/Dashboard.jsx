import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  BadgeEuro,
  Gauge,
  ListFilter,
  MessageSquareWarning,
  Search,
  Settings as SettingsIcon,
  Truck
} from 'lucide-react'
import PageHeader from '../components/PageHeader'
import KpiCard from '../components/KpiCard'
import VehicleCard from '../components/VehicleCard'
import EmptyState from '../components/EmptyState'
import Chip from '../components/Chip'
import { useFleet } from '../context/FleetContext'
import { alertSummary, activeVehicles, fleetKpis, logsForVehicle, openTicketsForVehicle } from '../lib/selectors'
import { formatMoney } from '../lib/format'

const FILTERS = [
  { id: 'all', label: 'Tous' },
  { id: 'immobilise', label: 'Immobilisés' },
  { id: 'service', label: 'Entretien à prévoir' }
]

export default function Dashboard() {
  const { state } = useFleet()
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('all')

  const kpis = useMemo(() => fleetKpis(state), [state])

  // Alertes préventives + tickets ouverts, calculés une fois pour toute la flotte active.
  const enriched = useMemo(
    () =>
      activeVehicles(state).map((v) => {
        const logs = logsForVehicle(state, v.id)
        return {
          vehicle: v,
          alerts: alertSummary(v, logs),
          openTickets: openTicketsForVehicle(state, v.id).length
        }
      }),
    [state]
  )

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    return enriched
      .filter(({ vehicle, alerts }) => {
        if (filter === 'immobilise') return vehicle.status === 'immobilise'
        if (filter === 'service') return alerts.due.length > 0 || alerts.soon.length > 0
        return true
      })
      .filter(({ vehicle }) => {
        if (!q) return true
        return [vehicle.id, vehicle.name, vehicle.plate, vehicle.brand_model, vehicle.serial_number]
          .filter(Boolean)
          .some((field) => String(field).toLowerCase().includes(q))
      })
      .sort((a, b) => {
        // Les véhicules en retard / immobilisés remontent en tête.
        const score = (e) => (e.vehicle.status === 'immobilise' ? 100 : 0) + e.alerts.due.length * 10
        return score(b) - score(a)
      })
  }, [enriched, filter, query])

  return (
    <>
      <PageHeader
        title="Flotte"
        subtitle={`${kpis.total} triporteur${kpis.total > 1 ? 's' : ''} suivis`}
        right={
          <Link
            to="/settings"
            className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white/5 text-slate-300 ring-1 ring-white/10"
            aria-label="Paramètres"
          >
            <SettingsIcon size={18} />
          </Link>
        }
      >
        <div className="mx-auto w-full max-w-2xl px-4 pb-2">
          <div className="relative">
            <Search size={17} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="ID, modèle ou n° de série…"
              className="input pl-9"
            />
          </div>
        </div>
        <div className="no-scrollbar mx-auto flex w-full max-w-2xl gap-2 overflow-x-auto px-4 pb-3">
          {FILTERS.map((f) => (
            <Chip
              key={f.id}
              active={filter === f.id}
              onClick={() => setFilter(f.id)}
              className="shrink-0"
            >
              {f.id === 'service' && <ListFilter size={13} />}
              {f.label}
            </Chip>
          ))}
        </div>
      </PageHeader>

      <div className="space-y-4 px-4 pt-4">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <KpiCard label="Flotte" value={kpis.total} sub={`${kpis.immobilised} immobilisé(s)`} icon={Truck} />
          <KpiCard
            label="Opérationnels"
            value={`${kpis.operationalPct}%`}
            sub={`${kpis.operational}/${kpis.total} en service`}
            accent="text-emerald-300"
            icon={Gauge}
          />
          <KpiCard
            label="Tickets ouverts"
            value={kpis.openTickets}
            sub="signalements à traiter"
            accent={kpis.openTickets > 0 ? 'text-amber-300' : 'text-slate-100'}
            icon={MessageSquareWarning}
          />
          <KpiCard
            label="Pièces (mois)"
            value={formatMoney(kpis.partsCostThisMonth)}
            sub="coût pièces engagé"
            accent="text-brand-400"
            icon={BadgeEuro}
          />
        </div>

        <div className="flex items-center justify-between px-1">
          <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-400">
            {filter === 'all' ? 'Parc' : FILTERS.find((f) => f.id === filter)?.label}
          </h2>
          <span className="font-mono text-xs text-slate-500">{visible.length} affiché(s)</span>
        </div>

        {visible.length === 0 ? (
          <EmptyState
            icon={Truck}
            title="Aucun triporteur"
            text={
              query
                ? 'Aucun résultat pour cette recherche.'
                : 'Aucun véhicule ne correspond à ce filtre.'
            }
          />
        ) : (
          <div className="space-y-2.5">
            {visible.map(({ vehicle, alerts, openTickets }) => (
              <VehicleCard
                key={vehicle.id}
                vehicle={vehicle}
                alerts={alerts}
                openTickets={openTickets}
              />
            ))}
          </div>
        )}
      </div>
    </>
  )
}
