import { useState } from 'react'
import { Plus, X } from 'lucide-react'

/**
 * Éditeur d'étiquettes libres : ajout à la volée (Entrée ou bouton),
 * suppression unitaire, et suggestions issues des étiquettes déjà utilisées.
 */
export default function TagEditor({ value = [], onChange, suggestions = [] }) {
  const [draft, setDraft] = useState('')

  const add = (raw) => {
    const tag = String(raw).trim()
    setDraft('')
    if (!tag || value.includes(tag)) return
    onChange([...value, tag])
  }

  const remove = (tag) => onChange(value.filter((t) => t !== tag))
  const available = suggestions.filter((s) => !value.includes(s))

  return (
    <div>
      {value.length > 0 && (
        <div className="mb-2 flex flex-wrap gap-1.5">
          {value.map((tag) => (
            <span
              key={tag}
              className="inline-flex items-center gap-1 rounded-full bg-brand-500/15 px-2.5 py-1 text-xs font-semibold text-brand-600 ring-1 ring-brand-500/40 dark:text-brand-300"
            >
              {tag}
              <button
                type="button"
                onClick={() => remove(tag)}
                className="grid h-4 w-4 place-items-center rounded-full hover:bg-brand-500/20"
                aria-label={`Retirer l'étiquette ${tag}`}
              >
                <X size={11} />
              </button>
            </span>
          ))}
        </div>
      )}

      <div className="flex gap-2">
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault()
              add(draft)
            }
          }}
          placeholder="Ajouter une étiquette…"
          className="input"
        />
        <button type="button" onClick={() => add(draft)} className="btn btn-ghost px-3" aria-label="Ajouter l'étiquette">
          <Plus size={16} />
        </button>
      </div>

      {available.length > 0 && (
        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] text-subtle">Suggestions :</span>
          {available.slice(0, 8).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => add(s)}
              className="rounded-full bg-surface-2 px-2 py-0.5 text-[11px] font-medium text-muted ring-1 ring-line transition hover:bg-surface"
            >
              + {s}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
