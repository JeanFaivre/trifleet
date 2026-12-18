import { useEffect, useState } from 'react'
import { Check } from 'lucide-react'
import Sheet from './Sheet'
import Chip from './Chip'
import TagEditor from './TagEditor'
import { STATUSES } from '../lib/constants'
import { useFleet } from '../context/FleetContext'
import { fleetSites, fleetTags } from '../lib/selectors'

function blankForm() {
  return {
    id: '',
    name: '',
    plate: '',
    brand_model: '',
    serial_number: '',
    motor_type: '',
    battery_serial: '',
    odometer_km: '',
    status: 'operationnel',
    assigned_to: '',
    site: '',
    tags: []
  }
}

function formFromVehicle(v) {
  return {
    id: v.id || '',
    name: v.name || '',
    plate: v.plate || '',
    brand_model: v.brand_model || '',
    serial_number: v.serial_number || '',
    motor_type: v.motor_type || '',
    battery_serial: v.battery_serial || '',
    odometer_km: v.odometer_km ?? '',
    status: v.status || 'operationnel',
    assigned_to: v.assigned_to || '',
    site: v.site || '',
    tags: Array.isArray(v.tags) ? v.tags : []
  }
}

/**
 * Fiche véhicule (création / édition) — utilisée par la gestion du parc.
 * `vehicle` à null = création ; sinon édition.
 */
export default function VehicleForm({ open, onClose, vehicle = null }) {
  const { state, addVehicle, updateVehicle } = useFleet()
  const isEdit = Boolean(vehicle)
  const [form, setForm] = useState(blankForm)
  const [error, setError] = useState(null)
  const tagSuggestions = fleetTags(state)
  const siteSuggestions = fleetSites(state, { includeRetired: true })

  useEffect(() => {
    if (!open) return
    setForm(vehicle ? formFromVehicle(vehicle) : blankForm())
    setError(null)
  }, [open, vehicle?.id])

  const set = (patch) => setForm((f) => ({ ...f, ...patch }))

  const handleSubmit = (e) => {
    e.preventDefault()
    const id = form.id.trim()
    if (!id) return setError("L'identifiant du triporteur est requis (ex. TRI-04).")
    if (!form.name.trim()) return setError('Le nom est requis.')

    if (!isEdit && state.vehicles.some((v) => v.id.toLowerCase() === id.toLowerCase())) {
      return setError(`L'identifiant « ${id} » est déjà utilisé.`)
    }

    const payload = { ...form, id, odometer_km: Math.max(0, Number(form.odometer_km) || 0) }
    if (isEdit) updateVehicle(vehicle.id, { ...payload, id: vehicle.id })
    else addVehicle(payload)
    onClose()
  }

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={isEdit ? 'Modifier le triporteur' : 'Nouveau triporteur'}
      subtitle={isEdit ? vehicle.id : "Ajout au parc"}
      footer={
        <div className="flex gap-2">
          <button type="button" onClick={onClose} className="btn btn-ghost px-5">
            Annuler
          </button>
          <button type="submit" form="vehicle-form" className="btn btn-primary flex-1">
            <Check size={18} /> {isEdit ? 'Enregistrer' : 'Ajouter au parc'}
          </button>
        </div>
      }
    >
      <form id="vehicle-form" onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="rounded-xl bg-red-500/10 px-3.5 py-3 text-sm text-red-600 ring-1 ring-red-500/25 dark:text-red-300">
            {error}
          </div>
        )}

        <div className="grid grid-cols-2 gap-3">
          <label className="block">
            <span className="label">Identifiant</span>
            <input
              type="text"
              value={form.id}
              onChange={(e) => set({ id: e.target.value.toUpperCase() })}
              placeholder="TRI-04"
              disabled={isEdit}
              className="input font-mono uppercase disabled:opacity-50"
            />
          </label>
          <label className="block">
            <span className="label">Immatriculation</span>
            <input
              type="text"
              value={form.plate}
              onChange={(e) => set({ plate: e.target.value.toUpperCase() })}
              placeholder="TR-0000"
              className="input font-mono uppercase"
            />
          </label>
        </div>

        <label className="block">
          <span className="label">Nom / usage</span>
          <input
            type="text"
            value={form.name}
            onChange={(e) => set({ name: e.target.value })}
            placeholder="Ex : Cargo Marché Sud"
            className="input"
          />
        </label>

        <label className="block">
          <span className="label">Marque / Modèle</span>
          <input
            type="text"
            value={form.brand_model}
            onChange={(e) => set({ brand_model: e.target.value })}
            placeholder="Ex : Urban Arrow Family"
            className="input"
          />
        </label>

        <div>
          <span className="label">Statut initial</span>
          <div className="flex flex-wrap gap-2">
            {STATUSES.map((s) => (
              <Chip key={s.id} active={form.status === s.id} onClick={() => set({ status: s.id })}>
                <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} />
                {s.label}
              </Chip>
            ))}
          </div>
        </div>

        <label className="block">
          <span className="label">Km compteur</span>
          <input
            type="number"
            inputMode="numeric"
            min="0"
            value={form.odometer_km}
            onChange={(e) => set({ odometer_km: e.target.value })}
            placeholder="0"
            className="input font-mono"
          />
        </label>

        <label className="block">
          <span className="label">N° de série cadre</span>
          <input
            type="text"
            value={form.serial_number}
            onChange={(e) => set({ serial_number: e.target.value })}
            className="input font-mono"
          />
        </label>

        <label className="block">
          <span className="label">Motorisation</span>
          <input
            type="text"
            value={form.motor_type}
            onChange={(e) => set({ motor_type: e.target.value })}
            placeholder="Ex : Bosch Cargo Line 250W"
            className="input"
          />
        </label>

        <label className="block">
          <span className="label">Batterie</span>
          <input
            type="text"
            value={form.battery_serial}
            onChange={(e) => set({ battery_serial: e.target.value })}
            placeholder="Ex : 36 V / 13.4 Ah (500 Wh)"
            className="input"
          />
        </label>

        <label className="block">
          <span className="label">Affecté à</span>
          <input
            type="text"
            value={form.assigned_to}
            onChange={(e) => set({ assigned_to: e.target.value })}
            placeholder="Ex : Kevin M."
            className="input"
          />
        </label>

        <label className="block">
          <span className="label">Site d'affectation</span>
          <input
            type="text"
            list="site-suggestions"
            value={form.site}
            onChange={(e) => set({ site: e.target.value })}
            placeholder="Ex : Dépôt Nord"
            className="input"
          />
          <datalist id="site-suggestions">
            {siteSuggestions.map((s) => (
              <option key={s} value={s} />
            ))}
          </datalist>
        </label>

        <div>
          <span className="label">Étiquettes</span>
          <TagEditor
            value={form.tags}
            onChange={(tags) => set({ tags })}
            suggestions={tagSuggestions}
          />
        </div>
      </form>
    </Sheet>
  )
}
