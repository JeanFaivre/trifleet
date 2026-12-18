import { ChevronLeft } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

/** En-tête de page épinglé, respectant la safe-area haute (encoche iPhone). */
export default function PageHeader({ title, subtitle, back = false, right = null, children = null }) {
  const navigate = useNavigate()
  return (
    <header className="sticky top-0 z-30 border-b border-white/5 bg-shop-900/90 backdrop-blur-md">
      <div className="safe-pt" />
      <div className="mx-auto flex w-full max-w-2xl items-center gap-3 px-4 py-3">
        {back && (
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white/5 text-slate-200 ring-1 ring-white/10 active:scale-95"
            aria-label="Retour"
          >
            <ChevronLeft size={20} />
          </button>
        )}
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-lg font-bold tracking-tight text-slate-100">{title}</h1>
          {subtitle && <p className="truncate text-xs text-slate-400">{subtitle}</p>}
        </div>
        {right}
      </div>
      {children}
    </header>
  )
}
