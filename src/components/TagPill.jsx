import { Tag, X } from 'lucide-react'

/** Étiquette libre affichée sur une carte véhicule ou une fiche. */
export default function TagPill({ tag, onRemove, icon = true, className = '' }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full bg-surface-2 px-2 py-0.5 text-[11px] font-medium text-muted ring-1 ring-line ${className}`}
    >
      {icon && <Tag size={11} className="text-subtle" />}
      {tag}
      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          className="ml-0.5 grid h-3.5 w-3.5 place-items-center rounded-full hover:bg-line"
          aria-label={`Retirer l'étiquette ${tag}`}
        >
          <X size={10} />
        </button>
      )}
    </span>
  )
}
