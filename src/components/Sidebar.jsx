import { NavLink } from 'react-router-dom'
import { Download, ListChecks, Moon, Plus, Settings, Sun, Truck } from 'lucide-react'
import BrandMark from './BrandMark'
import { useTheme } from '../context/ThemeContext'
import { useInstallPrompt } from '../hooks/useInstallPrompt'

const NAV = [
  { to: '/', icon: Truck, label: 'Flotte', end: true },
  { to: '/admin', icon: ListChecks, label: 'Gestion du parc' },
  { to: '/settings', icon: Settings, label: 'Paramètres' }
]

function NavItem({ to, icon: Icon, label, end }) {
  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) =>
        `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
          isActive
            ? 'bg-brand-500/15 text-brand-600 ring-1 ring-brand-500/30 dark:text-brand-300'
            : 'text-muted hover:bg-surface-2 hover:text-ink'
        }`
      }
    >
      <Icon size={18} />
      {label}
    </NavLink>
  )
}

/** Navigation latérale — écrans PC (usage analytique). Masquée sur mobile. */
export default function Sidebar({ onQuickAdd }) {
  const { theme, toggle } = useTheme()
  const { canInstall, installed, promptInstall } = useInstallPrompt()

  return (
    <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:flex lg:w-64 lg:flex-col lg:border-r lg:border-line lg:bg-surface">
      <div className="px-4 py-5 text-center">
        <BrandMark className="mx-auto" />
        <p className="mt-3 text-[11px] font-semibold uppercase tracking-wide text-subtle">
          Carnet de flotte triporteurs
        </p>
      </div>

      <nav className="flex flex-1 flex-col gap-1 px-3">
        {NAV.map((item) => (
          <NavItem key={item.to} {...item} />
        ))}
      </nav>

      <div className="space-y-2 border-t border-line p-3">
        <button type="button" onClick={onQuickAdd} className="btn btn-primary w-full py-3">
          <Plus size={18} /> Enregistrer une intervention
        </button>
        {!installed && canInstall && (
          <div className="space-y-2 rounded-xl bg-surface-2 p-3 ring-1 ring-line">
            <button type="button" onClick={promptInstall} className="btn btn-ghost w-full py-2.5">
              <Download size={16} /> Installer l'application
            </button>
            <p className="text-[11px] leading-relaxed text-subtle">
              Astuce : ce bouton apparaît dès que ton navigateur autorise l'installation. Confirme
              « Installer » dans la fenêtre, et TriFleet s'ouvre en plein écran et fonctionne hors-ligne.
            </p>
          </div>
        )}
        <button type="button" onClick={toggle} className="btn btn-ghost w-full py-2.5">
          {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
          {theme === 'dark' ? 'Thème clair' : 'Thème sombre'}
        </button>
      </div>
    </aside>
  )
}
