import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Archive, ArchiveRestore, Pencil, Plus, Trash2, Truck } from 'lucide-react'
import PageHeader from '../components/PageHeader'
import StatusBadge from '../components/StatusBadge'
import TagPill from '../components/TagPill'
import SitePill from '../components/SitePill'
import EmptyState from '../components/EmptyState'
import VehicleForm from '../components/VehicleForm'
import { useFleet } from '../context/FleetContext'
import { activeVehicles, retiredVehicles } from '../lib/selectors'
import { formatKm } from '../lib/format'

function VehicleRow({ vehicle, onEdit, onRetire, onDelete, logsCount, ticketsCount }) {
  return (
    <div className="card p-3.5">
      <Link to={`/vehicle/${vehicle.id}`} className="block active:scale-[0.99]">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-base font-bold text-ink">{vehicle.id}</span>
          <StatusBadge status={vehicle.status} />
          {vehicle.retired && (
            <span className="inline-flex items-center gap-1 rounded-full bg-surface-2 px-2 py-0.5 text-[11px] font-semibold text-muted ring-1 ring-line">
              <Archive size={12} /> Réformé
            </span>
          )}
        </div>
        <p className="mt-1 truncate text-sm text-muted">{vehicle.name || vehicle.plate}</p>
        <p className="truncate text-xs text-subtle">
          {[vehicle.brand_model, vehicle.plate].filter(Boolean).join(' · ')}
        </p>
        <p className="mt-1 font-mono text-xs text-subtle">
          {formatKm(vehicle.odometer_km)} km · {logsCount} interv. · {ticketsCount} sign.
        </p>
        {(vehicle.site || (vehicle.tags || []).length > 0) && (
          <div className="mt-1.5 flex flex-wrap gap-1">
            <SitePill site={vehicle.site} />
            {vehicle.tags.map((t) => (
              <TagPill key={t} tag={t} icon={false} />
            ))}
          </div>
        )}
      </Link>

      <div className="mt-3 flex gap-2 border-t border-line pt-3">
        <button type="button" onClick={onEdit} className="btn btn-ghost flex-1 py-2.5 text-xs">
          <Pencil size={15} /> Modifier
        </button>
        <button type="button" onClick={onRetire} className="btn btn-ghost flex-1 py-2.5 text-xs">
          {vehicle.retired ? <ArchiveRestore size={15} /> : <Archive size={15} />}
          {vehicle.retired ? 'Réactiver' : 'Réformer'}
        </button>
        <button
          type="button"
          onClick={onDelete}
          className="btn btn-danger px-3 py-2.5"
          aria-label="Supprimer définitivement"
        >
          <Trash2 size={15} />
        </button>
      </div>
    </div>
  )
}

export default function Admin() {
  const { state, setVehicleRetired, deleteVehicle } = useFleet()
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState(null)

  const active = useMemo(() => activeVehicles(state), [state])
  const retired = useMemo(() => retiredVehicles(state), [state])

  const counts = useMemo(() => {
    const logs = {}
    const tickets = {}
    state.logs.forEach((l) => (logs[l.vehicle_id] = (logs[l.vehicle_id] || 0) + 1))
    state.tickets.forEach((t) => (tickets[t.vehicle_id] = (tickets[t.vehicle_id] || 0) + 1))
    return { logs, tickets }
  }, [state])

  const openCreate = () => {
    setEditing(null)
    setFormOpen(true)
  }
  const openEdit = (vehicle) => {
    setEditing(vehicle)
    setFormOpen(true)
  }

  const handleRetire = (vehicle) => {
    const next = !vehicle.retired
    const msg = next
      ? `Réformer « ${vehicle.id} » ? Le véhicule quitte le parc actif (historique conservé, réactivable).`
      : `Réactiver « ${vehicle.id} » ? Le véhicule réintègre le parc actif.`
    if (window.confirm(msg)) setVehicleRetired(vehicle.id, next)
  }

  const handleDelete = (vehicle) => {
    const nLogs = counts.logs[vehicle.id] || 0
    const nTickets = counts.tickets[vehicle.id] || 0
    const msg =
      `Supprimer définitivement « ${vehicle.id} » ?\n\n` +
      `Cela effacera aussi ${nLogs} intervention(s) et ${nTickets} signalement(s).\n` +
      `Cette action est irréversible.`
    if (window.confirm(msg)) deleteVehicle(vehicle.id)
  }

  return (
    <>
      <PageHeader
        title="Gestion du parc"
        subtitle={`${active.length} en service · ${retired.length} réformé(s)`}
        back
      />

      <div className="space-y-4 px-4 pt-4 lg:pt-0">
        <button type="button" onClick={openCreate} className="btn btn-primary w-full py-3.5 text-base">
          <Plus size={20} /> Ajouter un triporteur
        </button>

        <p className="px-1 text-xs leading-relaxed text-subtle">
          <span className="font-semibold text-muted">Réformer</span> archive un véhicule sans perdre son
          historique. <span className="font-semibold text-muted">Supprimer</span> efface définitivement le
          véhicule et tout son historique.
        </p>

        <div>
          <h2 className="mb-2 px-1 text-xs font-semibold uppercase tracking-wide text-muted">
            En service ({active.length})
          </h2>
          {active.length === 0 ? (
            <EmptyState
              icon={Truck}
              title="Parc vide"
              text="Ajoute ton premier triporteur pour démarrer le suivi."
            />
          ) : (
            <div className="space-y-2.5">
              {active.map((v) => (
                <VehicleRow
                  key={v.id}
                  vehicle={v}
                  logsCount={counts.logs[v.id] || 0}
                  ticketsCount={counts.tickets[v.id] || 0}
                  onEdit={() => openEdit(v)}
                  onRetire={() => handleRetire(v)}
                  onDelete={() => handleDelete(v)}
                />
              ))}
            </div>
          )}
        </div>

        {retired.length > 0 && (
          <div>
            <h2 className="mb-2 px-1 text-xs font-semibold uppercase tracking-wide text-muted">
              Réformés ({retired.length})
            </h2>
            <div className="space-y-2.5">
              {retired.map((v) => (
                <VehicleRow
                  key={v.id}
                  vehicle={v}
                  logsCount={counts.logs[v.id] || 0}
                  ticketsCount={counts.tickets[v.id] || 0}
                  onEdit={() => openEdit(v)}
                  onRetire={() => handleRetire(v)}
                  onDelete={() => handleDelete(v)}
                />
              ))}
            </div>
          </div>
        )}
      </div>

      <VehicleForm open={formOpen} vehicle={editing} onClose={() => setFormOpen(false)} />
    </>
  )
}
