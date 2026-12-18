import { useEffect, useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'
import {
  Ban,
  BatteryCharging,
  Check,
  Cpu,
  Gauge,
  Info,
  MapPin,
  MessageSquareWarning,
  Pencil,
  Plus,
  TriangleAlert,
  Truck,
  User,
  Wrench,
  X
} from 'lucide-react'
import PageHeader from '../components/PageHeader'
import Chip from '../components/Chip'
import TagEditor from '../components/TagEditor'
import Sheet from '../components/Sheet'
import SitePill from '../components/SitePill'
import PreventiveAlerts from '../components/PreventiveAlerts'
import CategoryFilter from '../components/CategoryFilter'
import Timeline from '../components/Timeline'
import EmptyState from '../components/EmptyState'
import MaintenanceForm from '../components/MaintenanceForm'
import IssueForm from '../components/IssueForm'
import { useFleet } from '../context/FleetContext'
import { alertSummary, fleetTags, logsForVehicle, timelineForVehicle, vehicleById } from '../lib/selectors'
import { STATUSES } from '../lib/constants'
import { formatKm } from '../lib/format'

const PAGE_SIZE = 5

function InfoRow({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-3 py-2.5">
      <Icon size={16} className="mt-0.5 shrink-0 text-subtle" />
      <div className="min-w-0 flex-1">
        <div className="text-[10px] font-semibold uppercase tracking-wide text-subtle">{label}</div>
        <div className="break-words font-mono text-sm text-ink">{value || '—'}</div>
      </div>
    </div>
  )
}

export default function VehicleDetail() {
  const { id } = useParams()
  const { state, updateVehicle, toggleTicketResolved } = useFleet()

  const vehicle = vehicleById(state, id)
  const [logOpen, setLogOpen] = useState(false)
  const [issueOpen, setIssueOpen] = useState(false)
  const [infoOpen, setInfoOpen] = useState(false)
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE)
  const [editingOdo, setEditingOdo] = useState(false)
  const [odoDraft, setOdoDraft] = useState('')

  const logs = useMemo(() => logsForVehicle(state, id), [state, id])
  const alerts = useMemo(() => alertSummary(vehicle, logs), [vehicle, logs])
  const timeline = useMemo(() => timelineForVehicle(state, id), [state, id])
  const tagSuggestions = useMemo(() => fleetTags(state), [state])

  const filteredTimeline = useMemo(
    () =>
      categoryFilter === 'all'
        ? timeline
        : timeline.filter(
            (item) => item.kind === 'log' && (item.entries || []).some((e) => e.category === categoryFilter)
          ),
    [timeline, categoryFilter]
  )

  // Réinitialise la pagination quand le filtre change.
  useEffect(() => {
    setVisibleCount(PAGE_SIZE)
  }, [categoryFilter])

  const visibleTimeline = filteredTimeline.slice(0, visibleCount)
  const remaining = filteredTimeline.length - visibleTimeline.length

  const openTicketsCount = timeline.filter((t) => t.kind === 'ticket' && !t.resolved).length

  if (!vehicle) {
    return (
      <>
        <PageHeader title="Introuvable" back />
        <div className="px-4 pt-4">
          <EmptyState
            icon={Truck}
            title="Triporteur introuvable"
            text={`Aucun véhicule ne correspond à l'identifiant « ${id} ».`}
          />
        </div>
      </>
    )
  }

  const startEditOdo = () => {
    setOdoDraft(String(vehicle.odometer_km))
    setEditingOdo(true)
  }
  const saveOdo = () => {
    updateVehicle(vehicle.id, { odometer_km: Math.max(0, Number(odoDraft) || 0) })
    setEditingOdo(false)
  }

  return (
    <>
      <PageHeader
        title={vehicle.id}
        subtitle={`${vehicle.name}${vehicle.plate ? ` · ${vehicle.plate}` : ''}`}
        back
      />

      <div className="space-y-4 px-4 pt-4 lg:pt-0">
        {/* Statut modifiable en 1 clic */}
        <div className="card p-3.5">
          <div className="flex items-center justify-between gap-2">
            <span className="label">Statut du véhicule</span>
            <SitePill site={vehicle.site} />
          </div>
          <div className="flex flex-wrap gap-2">
            {STATUSES.map((s) => (
              <Chip
                key={s.id}
                active={vehicle.status === s.id}
                onClick={() => updateVehicle(vehicle.id, { status: s.id })}
              >
                <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} />
                {s.label}
              </Chip>
            ))}
          </div>

          <div className="mt-4 flex items-end justify-between border-t border-line pt-3.5">
            <div>
              <div className="text-[10px] font-semibold uppercase tracking-wide text-subtle">Kilométrage</div>
              {editingOdo ? (
                <div className="mt-1 flex items-center gap-2">
                  <input
                    type="number"
                    min="0"
                    autoFocus
                    value={odoDraft}
                    onChange={(e) => setOdoDraft(e.target.value)}
                    className="input w-32 py-2 font-mono"
                  />
                  <button
                    type="button"
                    onClick={saveOdo}
                    className="grid h-9 w-9 place-items-center rounded-lg bg-brand-500 text-white"
                    aria-label="Valider le kilométrage"
                  >
                    <Check size={17} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingOdo(false)}
                    className="grid h-9 w-9 place-items-center rounded-lg bg-surface-2 text-muted ring-1 ring-line"
                    aria-label="Annuler"
                  >
                    <X size={17} />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={startEditOdo}
                  className="mt-1 inline-flex items-center gap-2 font-mono text-2xl font-bold text-ink"
                >
                  <Gauge size={20} className="text-subtle" />
                  {formatKm(vehicle.odometer_km)} km
                  <Pencil size={14} className="text-subtle" />
                </button>
              )}
            </div>
            {openTicketsCount > 0 && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-red-500/15 px-2.5 py-1 text-[11px] font-semibold text-red-600 ring-1 ring-red-500/30 dark:text-red-300">
                <MessageSquareWarning size={13} /> {openTicketsCount} ouvert(s)
              </span>
            )}
          </div>
        </div>

        {vehicle.retired && (
          <div className="card flex items-center gap-3 p-3.5 ring-1 ring-line">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-surface-2 text-muted">
              <Ban size={18} />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-ink">Véhicule réformé</p>
              <p className="text-xs text-subtle">
                Hors parc actif. Réactivable depuis Paramètres → Gestion du parc.
              </p>
            </div>
          </div>
        )}

        {/* Actions principales */}
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          {!vehicle.retired && (
            <button type="button" onClick={() => setLogOpen(true)} className="btn btn-primary py-3.5 text-base">
              <Plus size={20} /> Enregistrer une intervention
            </button>
          )}
          {!vehicle.retired && (
            <button type="button" onClick={() => setIssueOpen(true)} className="btn btn-ghost py-3.5 text-base">
              <TriangleAlert size={18} /> Signaler un défaut
            </button>
          )}
          <button type="button" onClick={() => setInfoOpen(true)} className="btn btn-ghost py-3.5 text-base">
            <Info size={18} /> Infos du vélo
          </button>
        </div>

        {/* Alertes préventives */}
        <div>
          <div className="mb-2 flex items-center justify-between px-1">
            <h2 className="text-xs font-semibold uppercase tracking-wide text-muted">Alertes préventives</h2>
            {(alerts.due.length > 0 || alerts.soon.length > 0) && (
              <span className="font-mono text-xs text-subtle">
                {alerts.due.length} en retard · {alerts.soon.length} à prévoir
              </span>
            )}
          </div>
          <PreventiveAlerts statuses={alerts.statuses} />
        </div>

        {/* Chronologie */}
        <div>
          <div className="mb-2 flex items-center justify-between px-1">
            <h2 className="text-xs font-semibold uppercase tracking-wide text-muted">Chronologie</h2>
            <span className="font-mono text-xs text-subtle">{filteredTimeline.length} entrée(s)</span>
          </div>
          <div className="mb-3">
            <CategoryFilter value={categoryFilter} onChange={setCategoryFilter} />
          </div>

          {filteredTimeline.length === 0 ? (
            <EmptyState
              icon={Wrench}
              title="Aucune entrée"
              text="Aucune intervention ni signalement pour ce filtre."
            />
          ) : (
            <>
              <Timeline items={visibleTimeline} onToggleTicket={toggleTicketResolved} />
              {remaining > 0 && (
                <button
                  type="button"
                  onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
                  className="btn btn-ghost mt-2.5 w-full py-3"
                >
                  Afficher plus ({remaining} restante{remaining > 1 ? 's' : ''})
                </button>
              )}
            </>
          )}
        </div>

        {/* Étiquettes libres */}
        <div className="card p-3.5">
          <span className="label">Étiquettes</span>
          <TagEditor
            value={vehicle.tags || []}
            onChange={(tags) => updateVehicle(vehicle.id, { tags })}
            suggestions={tagSuggestions}
          />
        </div>
      </div>

      <MaintenanceForm open={logOpen} vehicle={vehicle} onClose={() => setLogOpen(false)} />
      <IssueForm open={issueOpen} vehicle={vehicle} onClose={() => setIssueOpen(false)} />

      <Sheet
        open={infoOpen}
        onClose={() => setInfoOpen(false)}
        title="Informations du vélo"
        subtitle={`${vehicle.id} · ${vehicle.brand_model}`}
      >
        <div className="divide-y divide-line">
          <InfoRow icon={Truck} label="Marque / Modèle" value={vehicle.brand_model} />
          <InfoRow icon={Cpu} label="N° de série cadre" value={vehicle.serial_number} />
          <InfoRow icon={Wrench} label="Motorisation" value={vehicle.motor_type} />
          <InfoRow icon={BatteryCharging} label="Batterie" value={vehicle.battery_serial} />
          <InfoRow icon={MapPin} label="Site d'affectation" value={vehicle.site} />
          <InfoRow icon={User} label="Affecté à" value={vehicle.assigned_to} />
        </div>
      </Sheet>
    </>
  )
}
