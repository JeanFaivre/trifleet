import { useEffect, useMemo, useState } from 'react'
import { CalendarClock, Check, Plus, Trash2 } from 'lucide-react'
import Sheet from './Sheet'
import Chip from './Chip'
import { CATEGORIES, CATEGORY_BY_ID, MAINT_TYPES, STATUSES } from '../lib/constants'
import { formatMoney, fromLocalInputValue, toLocalInputValue } from '../lib/format'
import { useFleet } from '../context/FleetContext'
import { openTicketsForVehicle, partsCost } from '../lib/selectors'

function blankForm(vehicle) {
  return {
    category: null,
    type: 'preventif',
    date: toLocalInputValue(),
    odometer: vehicle?.odometer_km ?? 0,
    labor: '',
    technician: '',
    description: '',
    parts: [],
    showDue: false,
    nextDueKm: '',
    nextDueDate: '',
    updateStatus: '',
    resolveTicketId: ''
  }
}

/**
 * Formulaire d'intervention rapide.
 * Parcours terrain : catégorie (1 tap) → note → Enregistrer.
 */
export default function MaintenanceForm({ open, onClose, vehicle }) {
  const { state, addMaintenanceLog } = useFleet()
  const [form, setForm] = useState(() => blankForm(vehicle))

  useEffect(() => {
    if (open) setForm(blankForm(vehicle))
  }, [open, vehicle?.id])

  const openTickets = useMemo(
    () => (vehicle ? openTicketsForVehicle(state, vehicle.id) : []),
    [state, vehicle]
  )

  const set = (patch) => setForm((f) => ({ ...f, ...patch }))
  const total = partsCost(form.parts)
  const interval = form.category ? CATEGORY_BY_ID[form.category]?.intervalKm : null

  const addPart = () =>
    setForm((f) => ({ ...f, parts: [...f.parts, { name: '', qty: 1, unit_cost: '' }] }))
  const updatePart = (i, patch) =>
    setForm((f) => ({ ...f, parts: f.parts.map((p, idx) => (idx === i ? { ...p, ...patch } : p)) }))
  const removePart = (i) =>
    setForm((f) => ({ ...f, parts: f.parts.filter((_, idx) => idx !== i) }))

  const suggestNextDue = () => {
    if (!interval) return
    set({ nextDueKm: Number(form.odometer || 0) + interval, showDue: true })
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!vehicle || !form.category) return
    addMaintenanceLog({
      vehicle_id: vehicle.id,
      date: fromLocalInputValue(form.date),
      odometer_at_service: form.odometer,
      type: form.type,
      category: form.category,
      description: form.description,
      parts_used: form.parts,
      labor_minutes: form.labor,
      technician: form.technician,
      next_due_km: form.nextDueKm,
      next_due_date: form.nextDueDate ? new Date(form.nextDueDate).toISOString() : null,
      update_status: form.updateStatus || undefined,
      resolve_ticket_id: form.resolveTicketId || undefined
    })
    onClose()
  }

  if (!vehicle) return null

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title="Loguer une intervention"
      subtitle={`${vehicle.id} · ${vehicle.brand_model}`}
      footer={
        <div className="flex gap-2">
          <button type="button" onClick={onClose} className="btn btn-ghost px-5">
            Annuler
          </button>
          <button
            type="submit"
            form="maintenance-form"
            disabled={!form.category}
            className="btn btn-primary flex-1 disabled:opacity-40"
          >
            <Check size={18} /> Enregistrer
          </button>
        </div>
      }
    >
      <form id="maintenance-form" onSubmit={handleSubmit} className="space-y-5">
        {/* Catégorie : boutons tags cliquables */}
        <div>
          <span className="label">Catégorie</span>
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((c) => (
              <Chip key={c.id} active={form.category === c.id} onClick={() => set({ category: c.id })}>
                {c.label}
              </Chip>
            ))}
          </div>
        </div>

        {/* Type d'intervention */}
        <div>
          <span className="label">Type</span>
          <div className="flex flex-wrap gap-2">
            {MAINT_TYPES.map((t) => (
              <Chip key={t.id} active={form.type === t.id} onClick={() => set({ type: t.id })}>
                {t.label}
              </Chip>
            ))}
          </div>
        </div>

        {/* Mesures */}
        <div className="grid grid-cols-2 gap-3">
          <label className="block">
            <span className="label">Km compteur</span>
            <input
              type="number"
              inputMode="numeric"
              min="0"
              value={form.odometer}
              onChange={(e) => set({ odometer: e.target.value })}
              className="input font-mono"
            />
          </label>
          <label className="block">
            <span className="label">Temps (min)</span>
            <input
              type="number"
              inputMode="numeric"
              min="0"
              step="5"
              placeholder="45"
              value={form.labor}
              onChange={(e) => set({ labor: e.target.value })}
              className="input font-mono"
            />
          </label>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <label className="block">
            <span className="label">Date</span>
            <input
              type="datetime-local"
              value={form.date}
              onChange={(e) => set({ date: e.target.value })}
              className="input font-mono text-sm"
            />
          </label>
          <label className="block">
            <span className="label">Intervenant</span>
            <input
              type="text"
              placeholder="Initiales"
              value={form.technician}
              onChange={(e) => set({ technician: e.target.value })}
              className="input font-mono uppercase"
              maxLength={12}
            />
          </label>
        </div>

        {/* Description */}
        <label className="block">
          <span className="label">Ce qui a été fait</span>
          <textarea
            rows={3}
            placeholder="Ex : purge circuit + plaquettes avant"
            value={form.description}
            onChange={(e) => set({ description: e.target.value })}
            className="input resize-none"
          />
        </label>

        {/* Pièces */}
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <span className="label mb-0">Pièces utilisées</span>
            <span className="font-mono text-xs text-brand-400">{formatMoney(total)}</span>
          </div>
          <div className="space-y-2">
            {form.parts.map((p, i) => (
              <div key={i} className="flex items-center gap-2">
                <input
                  type="text"
                  placeholder="Désignation"
                  value={p.name}
                  onChange={(e) => updatePart(i, { name: e.target.value })}
                  className="input flex-1 py-2 text-sm"
                />
                <input
                  type="number"
                  min="1"
                  value={p.qty}
                  onChange={(e) => updatePart(i, { qty: e.target.value })}
                  className="input w-14 px-2 py-2 text-center font-mono text-sm"
                  aria-label="Quantité"
                />
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="€"
                  value={p.unit_cost}
                  onChange={(e) => updatePart(i, { unit_cost: e.target.value })}
                  className="input w-20 px-2 py-2 text-right font-mono text-sm"
                  aria-label="Coût unitaire"
                />
                <button
                  type="button"
                  onClick={() => removePart(i)}
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-white/5 text-slate-400 ring-1 ring-white/10"
                  aria-label="Supprimer la pièce"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>
          <button type="button" onClick={addPart} className="btn btn-ghost mt-2 w-full py-2 text-xs">
            <Plus size={15} /> Ajouter une pièce
          </button>
        </div>

        {/* Statut du véhicule */}
        <div>
          <span className="label">Statut du triporteur après intervention</span>
          <div className="flex flex-wrap gap-2">
            <Chip active={form.updateStatus === ''} onClick={() => set({ updateStatus: '' })}>
              Ne pas changer
            </Chip>
            {STATUSES.map((s) => (
              <Chip
                key={s.id}
                active={form.updateStatus === s.id}
                onClick={() => set({ updateStatus: s.id })}
              >
                {s.label}
              </Chip>
            ))}
          </div>
        </div>

        {/* Clôturer un signalement lié */}
        {openTickets.length > 0 && (
          <div>
            <span className="label">Clôturer un signalement ouvert</span>
            <div className="space-y-2">
              {openTickets.map((t) => (
                <label
                  key={t.id}
                  className="flex cursor-pointer items-start gap-3 rounded-xl bg-shop-850 p-3 ring-1 ring-white/5"
                >
                  <input
                    type="radio"
                    name="resolveTicket"
                    checked={form.resolveTicketId === t.id}
                    onChange={() => set({ resolveTicketId: t.id })}
                    className="mt-0.5 h-4 w-4 accent-amber-500"
                  />
                  <span className="min-w-0 flex-1 text-sm text-slate-300">{t.note}</span>
                </label>
              ))}
            </div>
          </div>
        )}

        {/* Échéance suivante */}
        <div className="rounded-xl bg-shop-850 p-3 ring-1 ring-white/5">
          <button
            type="button"
            onClick={() => set({ showDue: !form.showDue })}
            className="flex w-full items-center justify-between text-sm font-semibold text-slate-300"
          >
            <span className="inline-flex items-center gap-2">
              <CalendarClock size={16} /> Prochaine échéance (optionnel)
            </span>
            <span className="text-slate-500">{form.showDue ? '−' : '+'}</span>
          </button>

          {form.showDue && (
            <div className="mt-3 space-y-3">
              {interval && (
                <button
                  type="button"
                  onClick={suggestNextDue}
                  className="chip chip-off w-full justify-center"
                >
                  Suggérer : {Number(form.odometer || 0) + interval} km (+{interval} km)
                </button>
              )}
              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="label">Échéance km</span>
                  <input
                    type="number"
                    min="0"
                    value={form.nextDueKm}
                    onChange={(e) => set({ nextDueKm: e.target.value })}
                    className="input font-mono"
                  />
                </label>
                <label className="block">
                  <span className="label">Échéance date</span>
                  <input
                    type="date"
                    value={form.nextDueDate}
                    onChange={(e) => set({ nextDueDate: e.target.value })}
                    className="input font-mono text-sm"
                  />
                </label>
              </div>
            </div>
          )}
        </div>
      </form>
    </Sheet>
  )
}
