import { useEffect } from 'react'
import { X } from 'lucide-react'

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
        className="absolute inset-0 bg-black/65 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-modal="true"
        className="relative z-10 flex max-h-[92vh] w-full flex-col overflow-hidden rounded-t-3xl bg-shop-900 shadow-2xl ring-1 ring-white/10 sm:max-w-lg sm:rounded-3xl"
      >
        <div className="flex items-start gap-3 border-b border-white/5 px-4 py-3.5">
          <div className="min-w-0 flex-1">
            <h2 className="truncate text-base font-bold text-slate-100">{title}</h2>
            {subtitle && <p className="mt-0.5 truncate font-mono text-xs text-slate-400">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white/5 text-slate-300 ring-1 ring-white/10 active:scale-95"
            aria-label="Fermer"
          >
            <X size={18} />
          </button>
        </div>

        <div className="no-scrollbar flex-1 overflow-y-auto px-4 py-4">{children}</div>

        {footer && (
          <div className="safe-pb border-t border-white/5 bg-shop-900 px-4 pb-3 pt-3">{footer}</div>
        )}
      </div>
    </div>
  )
}
