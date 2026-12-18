import { NavLink, useLocation } from 'react-router-dom'
import { Plus, Settings, Truck } from 'lucide-react'

function NavItem({ to, icon: Icon, label }) {
  const { pathname } = useLocation()
  const active = pathname === to
  return (
    <NavLink
      to={to}
      className={`flex min-h-touch flex-1 flex-col items-center justify-center gap-1 py-1.5 text-[11px] font-semibold transition ${
        active ? 'text-brand-500' : 'text-subtle'
      }`}
    >
      <Icon size={20} strokeWidth={active ? 2.4 : 2} />
      {label}
    </NavLink>
  )
}

/**
 * Barre de navigation basse + bouton d'action central (log rapide depuis n'importe où).
 * Mobile/tablette uniquement : masquée sur desktop (voir Sidebar).
 */
export default function BottomNav({ onQuickAdd }) {
  return (
    <nav className="safe-pb fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface/95 backdrop-blur-md lg:hidden">
      <div className="mx-auto flex w-full max-w-2xl items-center justify-between px-6">
        <NavItem to="/" icon={Truck} label="Flotte" />
        <button
          type="button"
          onClick={onQuickAdd}
          className="-mt-6 grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-brand-500 text-white shadow-fab ring-4 ring-surface active:scale-95"
          aria-label="Enregistrer une intervention"
        >
          <Plus size={26} strokeWidth={2.6} />
        </button>
        <NavItem to="/settings" icon={Settings} label="Paramètres" />
      </div>
    </nav>
  )
}
