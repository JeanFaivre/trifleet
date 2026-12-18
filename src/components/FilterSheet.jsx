import { useEffect, useState } from 'react'
import { Check, Filter, Trash2 } from 'lucide-react'
import Sheet from './Sheet'
import { STATUSES } from '../lib/constants'

function blankForm() {
  return { label: '', status: 'all', site: '', tag: '', alerts: false }
}

/**
 * Création et gestion des filtres d'affichage personnalisés :
 * un libellé + des critères (statut, site, étiquette, alertes) enregistrés comme chip.
 */
export default function FilterSheet({
  open,
  onClose,
  suggestions = [],
  siteOptions = [],
  savedFilters = [],
  onSave,
  onDelete
}) {
  const [form, setForm] = useState(blankForm)

  useEffect(() => {
    if (open) setForm(blankForm())
  }, [open])

  const set = (patch) => setForm((f) => ({ ...f, ...patch }))

  const handleSubmit = (e) => {
    e.preventDefault()
    const tag = form.tag.trim()
    const label = form.label.trim() || tag || form.site || 'Filtre'
    onSave({ label, status: form.status, site: form.site || null, tag: tag || null, alerts: form.alerts })
    onClose()
  }

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title="Filtres d'affichage"
      subtitle="Créer un filtre réutilisable"
      footer={
        <div className="flex gap-2">
          <button type="button" onClick={onClose} className="btn btn-ghost px-5">
            Annuler
          </button>
          <button type="submit" form="filter-form" className="btn btn-primary flex-1">
            <Check size={18} /> Enregistrer le filtre
          </button>
        </div>
      }
    >
      <form id="filter-form" onSubmit={handleSubmit} className="space-y-4">
        <label className="block">
          <span className="label">Nom du filtre</span>
          <input
            type="text"
            value={form.label}
            onChange={(e) => set({ label: e.target.value })}
            placeholder="Ex : Véhicules du dépôt Nord"
            className="input"
          />
        </label>

        <label className="block">
          <span className="label">Statut</span>
          <select value={form.status} onChange={(e) => set({ status: e.target.value })} className="input">
            <option value="all">Tous les statuts</option>
            {STATUSES.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>
        </label>

        {siteOptions.length > 0 && (
          <label className="block">
            <span className="label">Site</span>
            <select value={form.site} onChange={(e) => set({ site: e.target.value })} className="input">
              <option value="">Tous les sites</option>
              {siteOptions.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </label>
        )}

        <label className="block">
          <span className="label">Étiquette</span>
          <input
            type="text"
            list="filter-tag-suggestions"
            value={form.tag}
            onChange={(e) => set({ tag: e.target.value })}
            placeholder="Laisser vide pour ignorer"
            className="input"
          />
          <datalist id="filter-tag-suggestions">
            {suggestions.map((s) => (
              <option key={s} value={s} />
            ))}
          </datalist>
        </label>

        <label className="flex items-center gap-3 rounded-xl bg-surface-2 p-3 ring-1 ring-line">
          <input
            type="checkbox"
            checked={form.alerts}
            onChange={(e) => set({ alerts: e.target.checked })}
            className="h-4 w-4 accent-brand-500"
          />
          <span className="text-sm text-ink">Uniquement les véhicules avec entretien à prévoir</span>
        </label>

        {savedFilters.length > 0 && (
          <div>
            <span className="label">Filtres enregistrés</span>
            <div className="space-y-2">
              {savedFilters.map((f) => (
                <div
                  key={f.id}
                  className="flex items-center gap-3 rounded-xl bg-surface-2 p-2.5 ring-1 ring-line"
                >
                  <Filter size={15} className="shrink-0 text-subtle" />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-semibold text-ink">{f.label}</div>
                    <div className="truncate text-[11px] text-subtle">
                      {[
                        f.status && f.status !== 'all' ? STATUSES.find((s) => s.id === f.status)?.label : null,
                        f.site ? `Site : ${f.site}` : null,
                        f.tag ? `#${f.tag}` : null,
                        f.alerts ? 'alertes' : null
                      ]
                        .filter(Boolean)
                        .join(' · ') || 'Tous les véhicules'}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDelete(f.id)}
                    className="btn btn-danger px-2.5 py-2"
                    aria-label={`Supprimer le filtre ${f.label}`}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </form>
    </Sheet>
  )
}
