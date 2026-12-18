import { useEffect, useMemo, useState } from 'react'
import { CalendarClock, Check, Plus, Stethoscope, Trash2 } from 'lucide-react'
import Sheet from './Sheet'
import Chip from './Chip'
import { CATEGORIES, CATEGORY_BY_ID, MAINT_TYPES, STATUSES } from '../lib/constants'
import { formatMoney, fromLocalInputValue, toLocalInputValue } from '../lib/format'
import { useFleet } from '../context/FleetContext'
import { openTicketsForVehicle, partsCost } from '../lib/selectors'

function blankPart() {
  return { key: Math.random().toString(36).slice(2, 9), name: '', qty: 1, unit_cost: '' }
}

function blankAction() {
  return {
    key: Math.random().toString(36).slice(2, 9),
    type: 'preventif',
    category: '',
    parts: [],
    description: ''
  }
}

function blankForm() {
  return {
    date: toLocalInputValue(),
    labor: '',
    technician: '',
    diagnostic: '',
    showDiag: false,
    actions: [blankAction()],
    updateStatus: '',
    resolveTicketId: '',
    showDue: false,
    nextDueKm: '',
    nextDueDate: ''
  }
}

/**
 * Formulaire d'intervention rapide.
 * En haut : les 4 champs globaux (Date, Durée, Intervenant, Diagnostic).
 * En dessous : « Ce qui a été fait » — une ligne par action réalisée
 * (Type + Catégorie + Pièce + Détail), ajoutée via le bouton « Ajouter ».
 * Une seule intervention est enregistrée, contenant toutes les actions.
 */
export default function MaintenanceForm({ open, onClose, vehicle }) {
  const { state, addMaintenanceLog } = useFleet()
  const [form, setForm] = useState(blankForm)

  useEffect(() => {
    if (open) setForm(blankForm())
  }, [open, vehicle?.id])

  const openTickets = useMemo(
    () => (vehicle ? openTicketsForVehicle(state, vehicle.id) : []),
    [state, vehicle]
  )

  const set = (patch) => setForm((f) => ({ ...f, ...patch }))
  const setAction = (key, patch) =>
    setForm((f) => ({ ...f, actions: f.actions.map((a) => (a.key === key ? { ...a, ...patch } : a)) }))
  const addAction = () => setForm((f) => ({ ...f, actions: [...f.actions, blankAction()] }))
  const removeAction = (key) =>
    setForm((f) => ({ ...f, actions: f.actions.filter((a) => a.key !== key) }))

  const addPart = (actionKey) =>
    setForm((f) => ({
      ...f,
      actions: f.actions.map((a) => (a.key === actionKey ? { ...a, parts: [...a.parts, blankPart()] } : a))
    }))
  const setPart = (actionKey, partKey, patch) =>
    setForm((f) => ({
      ...f,
      actions: f.actions.map((a) =>
        a.key === actionKey
          ? { ...a, parts: a.parts.map((p) => (p.key === partKey ? { ...p, ...patch } : p)) }
          : a
      )
    }))
  const removePart = (actionKey, partKey) =>
    setForm((f) => ({
      ...f,
      actions: f.actions.map((a) =>
        a.key === actionKey ? { ...a, parts: a.parts.filter((p) => p.key !== partKey) } : a
      )
    }))

  const validActions = form.actions.filter((a) => a.type && a.category)
  const total = partsCost(
    form.actions.flatMap((a) => a.parts.map((p) => ({ qty: p.qty, unit_cost: p.unit_cost })))
  )

  // L'échéance suggérée n'a de sens que pour une catégorie unique.
  const categories = [...new Set(validActions.map((a) => a.category))]
  const interval = categories.length === 1 ? CATEGORY_BY_ID[categories[0]]?.intervalKm : null
  const odometer = Number(vehicle?.odometer_km || 0)

  const suggestNextDue = () => {
    if (!interval) return
    set({ nextDueKm: odometer + interval, showDue: true })
  }

  const canSubmit = validActions.length > 0

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!vehicle || !canSubmit) return
    addMaintenanceLog({
      vehicle_id: vehicle.id,
      date: fromLocalInputValue(form.date),
      odometer_at_service: odometer,
      entries: validActions.map((a) => ({
        type: a.type,
        category: a.category,
        description: a.description.trim()
      })),
      diagnostic: form.diagnostic.trim(),
      parts_used: form.actions
        .flatMap((a) => a.parts)
        .filter((p) => p.name.trim())
        .map((p) => ({ name: p.name.trim(), qty: p.qty, unit_cost: p.unit_cost })),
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
      title="Enregistrer une intervention"
      subtitle={`${vehicle.id} · ${vehicle.brand_model}`}
      footer={
        <div className="flex gap-2">
          <button type="button" onClick={onClose} className="btn btn-ghost px-5">
            Annuler
          </button>
          <button
            type="submit"
            form="maintenance-form"
            disabled={!canSubmit}
            className="btn btn-primary flex-1 disabled:opacity-40"
          >
            <Check size={18} /> Enregistrer
          </button>
        </div>
      }
    >
      <form id="maintenance-form" onSubmit={handleSubmit} className="space-y-5">
        {/* Les 4 champs globaux */}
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
            <span className="label">Durée (min)</span>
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
          <div>
            <span className="label">Diagnostic</span>
            <button
              type="button"
              onClick={() => set({ showDiag: !form.showDiag })}
              className={`btn w-full py-2.5 text-sm ${form.showDiag ? 'btn-primary' : 'btn-ghost'}`}
            >
              <Stethoscope size={16} /> {form.showDiag ? 'Masquer' : 'Saisir'}
            </button>
          </div>
        </div>

        {form.showDiag && (
          <label className="block">
            <span className="label">Diagnostic</span>
            <textarea
              rows={3}
              autoFocus
              placeholder="Ex : jeu dans le pivot de direction côté droit"
              value={form.diagnostic}
              onChange={(e) => set({ diagnostic: e.target.value })}
              className="input resize-none"
            />
          </label>
        )}

        {/* Ce qui a été fait : une ligne par action */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="label mb-0">Ce qui a été fait</span>
            {total > 0 && (
              <span className="font-mono text-xs text-brand-600 dark:text-brand-300">{formatMoney(total)}</span>
            )}
          </div>

          {form.actions.map((a, i) => (
            <div key={a.key} className="space-y-2.5 rounded-xl bg-surface p-3 ring-1 ring-line">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-wide text-muted">
                  Action {i + 1}
                </span>
                {form.actions.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeAction(a.key)}
                    className="grid h-8 w-8 place-items-center rounded-lg bg-surface text-muted ring-1 ring-line"
                    aria-label="Supprimer l'action"
                  >
                    <Trash2 size={15} />
                  </button>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <label className="block">
                  <span className="label">Type</span>
                  <select
                    value={a.type}
                    onChange={(e) => setAction(a.key, { type: e.target.value })}
                    className="input"
                  >
                    {MAINT_TYPES.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block">
                  <span className="label">Catégorie</span>
                  <select
                    value={a.category}
                    onChange={(e) => setAction(a.key, { category: e.target.value })}
                    className="input"
                  >
                    <option value="">— Choisir —</option>
                    {CATEGORIES.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div>
                <span className="label">Pièces utilisées</span>
                <div className="space-y-2">
                  {a.parts.map((p) => (
                    <div key={p.key} className="flex items-center gap-2">
                      <input
                        type="text"
                        placeholder="Désignation"
                        value={p.name}
                        onChange={(e) => setPart(a.key, p.key, { name: e.target.value })}
                        className="input flex-1 py-2 text-sm"
                      />
                      <input
                        type="number"
                        min="1"
                        value={p.qty}
                        onChange={(e) => setPart(a.key, p.key, { qty: e.target.value })}
                        className="input w-14 px-2 py-2 text-center font-mono text-sm"
                        aria-label="Quantité"
                      />
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        placeholder="€"
                        value={p.unit_cost}
                        onChange={(e) => setPart(a.key, p.key, { unit_cost: e.target.value })}
                        className="input w-20 px-2 py-2 text-right font-mono text-sm"
                        aria-label="Coût unitaire"
                      />
                      <button
                        type="button"
                        onClick={() => removePart(a.key, p.key)}
                        className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-surface-2 text-muted ring-1 ring-line"
                        aria-label="Supprimer la pièce"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => addPart(a.key)}
                  className="btn btn-ghost mt-2 w-full py-2 text-xs"
                >
                  <Plus size={15} /> Ajouter une pièce
                </button>
              </div>

              <label className="block">
                <span className="label">Détail</span>
                <textarea
                  rows={2}
                  placeholder="Détail de l'intervention…"
                  value={a.description}
                  onChange={(e) => setAction(a.key, { description: e.target.value })}
                  className="input resize-none"
                />
              </label>
            </div>
          ))}

          <button type="button" onClick={addAction} className="btn btn-primary w-full py-2.5 text-sm">
            <Plus size={16} /> Ajouter une action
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
                  className="flex cursor-pointer items-start gap-3 rounded-xl bg-surface-2 p-3 ring-1 ring-line"
                >
                  <input
                    type="radio"
                    name="resolveTicket"
                    checked={form.resolveTicketId === t.id}
                    onChange={() => set({ resolveTicketId: t.id })}
                    className="mt-0.5 h-4 w-4 accent-brand-500"
                  />
                  <span className="min-w-0 flex-1 text-sm text-ink">{t.note}</span>
                </label>
              ))}
            </div>
          </div>
        )}

        {/* Échéance suivante */}
        <div className="rounded-xl bg-surface-2 p-3 ring-1 ring-line">
          <button
            type="button"
            onClick={() => set({ showDue: !form.showDue })}
            className="flex w-full items-center justify-between text-sm font-semibold text-ink"
          >
            <span className="inline-flex items-center gap-2">
              <CalendarClock size={16} /> Prochaine échéance (optionnel)
            </span>
            <span className="text-subtle">{form.showDue ? '−' : '+'}</span>
          </button>

          {form.showDue && (
            <div className="mt-3 space-y-3">
              {interval && (
                <button
                  type="button"
                  onClick={suggestNextDue}
                  className="chip chip-off w-full justify-center"
                >
                  Suggérer : {odometer + interval} km (+{interval} km)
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
