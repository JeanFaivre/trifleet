import { useEffect } from 'react'
import { X } from 'lucide-react'
import BrandMark from './BrandMark'

/**
 * Drawer plein-bas sur mobile (pouce-friendly), modal centré sur desktop.
 * Le corps est scrollable et la zone d'action est protégée par la safe-area.
 */
export default function Sheet({ open, onClose, title, subtitle, children, footer }) {
  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && onClose?.()
    document.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [open, onClose])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center">
      <div
        className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm dark:bg-black/70"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-modal="true"
        className="relative z-10 flex max-h-[92vh] w-full flex-col overflow-hidden rounded-t-3xl bg-surface shadow-2xl ring-1 ring-line sm:max-w-lg sm:rounded-3xl"
      >
        <div className="flex items-start gap-3 border-b border-line px-4 py-3.5">
          <div className="min-w-0 flex-1">
            <h2 className="truncate text-base font-bold text-ink">{title}</h2>
            {subtitle && <p className="mt-0.5 truncate font-mono text-xs text-muted">{subtitle}</p>}
          </div>
          <BrandMark className="mt-0.5 mr-2 shrink-0" />
          <button
            type="button"
            onClick={onClose}
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-surface-2 text-ink ring-1 ring-line active:scale-95"
            aria-label="Fermer"
          >
            <X size={18} />
          </button>
        </div>

        <div className="no-scrollbar flex-1 overflow-y-auto px-4 py-4">{children}</div>

        {footer && (
          <div className="safe-pb border-t border-line bg-surface px-4 pb-3 pt-3">{footer}</div>
        )}
      </div>
    </div>
  )
}
