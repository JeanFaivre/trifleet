import { MapPin } from 'lucide-react'

/**
 * Étiquette de lieu d'affectation (multi-site). Rendue en bleu marine pour se
 * distinguer des étiquettes libres (rouge Yokler).
 */
export default function SitePill({ site, className = '' }) {
  if (!site) return null
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full bg-navy-500/10 px-2 py-0.5 text-[11px] font-semibold text-navy-600 ring-1 ring-navy-500/30 dark:bg-navy-400/15 dark:text-navy-400 dark:ring-navy-400/30 ${className}`}
    >
      <MapPin size={11} />
      {site}
    </span>
  )
}
