import { ChevronLeft } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

/** En-tête de page épinglé, respectant la safe-area haute (encoche iPhone). */
export default function PageHeader({ title, subtitle, back = false, right = null, mobileRow = null, children = null }) {
  const navigate = useNavigate()

  const row = (
    <div className="mx-auto flex w-full max-w-2xl items-center gap-3 px-4 py-3 lg:max-w-none">
      {back && (
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-surface-2 text-ink ring-1 ring-line active:scale-95"
          aria-label="Retour"
        >
          <ChevronLeft size={20} />
        </button>
      )}
      <div className="min-w-0 flex-1">
        <h1 className="truncate text-lg font-bold tracking-tight text-ink">{title}</h1>
        {subtitle && <p className="truncate text-xs text-muted">{subtitle}</p>}
      </div>
      {right}
    </div>
  )

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-surface/90 backdrop-blur-md lg:static lg:mx-4 lg:mb-4 lg:rounded-2xl lg:border lg:border-line">
      <div className="safe-pt lg:hidden" />
      {mobileRow ? (
        <>
          <div className="lg:hidden">{mobileRow}</div>
          {title && <div className="hidden lg:block">{row}</div>}
        </>
      ) : (
        row
      )}
      {children}
    </header>
  )
}
