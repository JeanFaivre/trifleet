import Chip from './Chip'
import { CATEGORIES } from '../lib/constants'

/** Filtre par catégorie d'intervention (tags cliquables, pas de menu déroulant). */
export default function CategoryFilter({ value, onChange }) {
  return (
    <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
      <Chip active={value === 'all'} onClick={() => onChange('all')} className="shrink-0">
        Tout
      </Chip>
      {CATEGORIES.map((c) => (
        <Chip key={c.id} active={value === c.id} onClick={() => onChange(c.id)} className="shrink-0">
          {c.short}
        </Chip>
      ))}
    </div>
  )
}
