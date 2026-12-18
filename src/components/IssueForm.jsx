import { useEffect, useState } from 'react'
import { Check } from 'lucide-react'
import Sheet from './Sheet'
import Chip from './Chip'
import { SEVERITIES } from '../lib/constants'
import { fromLocalInputValue, toLocalInputValue } from '../lib/format'
import { useFleet } from '../context/FleetContext'

function blankForm() {
  return { severity: 'moyenne', date: toLocalInputValue(), reporter: '', note: '' }
}

/** Signalement rapide d'un défaut : sévérité (1 tap) → note → Envoyer. */
export default function IssueForm({ open, onClose, vehicle }) {
  const { addIssueTicket } = useFleet()
  const [form, setForm] = useState(blankForm)

  useEffect(() => {
    if (open) setForm(blankForm())
  }, [open, vehicle?.id])

  const set = (patch) => setForm((f) => ({ ...f, ...patch }))

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!vehicle || !form.note.trim()) return
    addIssueTicket({
      vehicle_id: vehicle.id,
      date: fromLocalInputValue(form.date),
      severity: form.severity,
      reporter: form.reporter,
      note: form.note.trim()
    })
    onClose()
  }

  if (!vehicle) return null

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title="Signaler un défaut"
      subtitle={`${vehicle.id} · ${vehicle.brand_model}`}
      footer={
        <div className="flex gap-2">
          <button type="button" onClick={onClose} className="btn btn-ghost px-5">
            Annuler
          </button>
          <button
            type="submit"
            form="issue-form"
            disabled={!form.note.trim()}
            className="btn btn-primary flex-1 disabled:opacity-40"
          >
            <Check size={18} /> Envoyer le signalement
          </button>
        </div>
      }
    >
      <form id="issue-form" onSubmit={handleSubmit} className="space-y-5">
        <div>
          <span className="label">Gravité</span>
          <div className="flex flex-wrap gap-2">
            {SEVERITIES.map((s) => (
              <Chip key={s.id} active={form.severity === s.id} onClick={() => set({ severity: s.id })}>
                {s.label}
              </Chip>
            ))}
          </div>
        </div>

        <label className="block">
          <span className="label">Défaut constaté</span>
          <textarea
            rows={4}
            autoFocus
            placeholder="Ex : bruit métallique à l'avant en tournant"
            value={form.note}
            onChange={(e) => set({ note: e.target.value })}
            className="input resize-none"
          />
        </label>

        <div className="grid grid-cols-2 gap-3">
          <label className="block">
            <span className="label">Signalé par</span>
            <input
              type="text"
              placeholder="Nom / initiales"
              value={form.reporter}
              onChange={(e) => set({ reporter: e.target.value })}
              className="input"
            />
          </label>
          <label className="block">
            <span className="label">Date</span>
            <input
              type="datetime-local"
              value={form.date}
              onChange={(e) => set({ date: e.target.value })}
              className="input font-mono text-sm"
            />
          </label>
        </div>
      </form>
    </Sheet>
  )
}
