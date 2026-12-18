import { useMemo, useState } from 'react'
import { BadgeEuro, Download, Gauge, ListFilter, MapPin, MessageSquareWarning, Plus, Search, Truck } from 'lucide-react'
import PageHeader from '../components/PageHeader'
import KpiCard from '../components/KpiCard'
import VehicleCard from '../components/VehicleCard'
import EmptyState from '../components/EmptyState'
import Chip from '../components/Chip'
import BrandMark from '../components/BrandMark'
import StatusDistribution from '../components/StatusDistribution'
import CategoryHealth from '../components/CategoryHealth'
import FleetTable from '../components/FleetTable'
import FilterSheet from '../components/FilterSheet'
import { useFleet } from '../context/FleetContext'
import { useInstallPrompt } from '../hooks/useInstallPrompt'
import {
  enrichFleet,
  fleetHealth,
  fleetKpis,
  fleetSites,
  fleetTags,
  matchFilter,
  matchQuery
} from '../lib/selectors'
import { STATUS_BY_ID } from '../lib/constants'
import { formatMoney } from '../lib/format'

const QUICK_FILTERS = [
  { id: 'all', label: 'Tous' },
  { id: 'immobilise', label: 'Immobilisés' },
  { id: 'service', label: 'Entretien à prévoir' }
]

// Ordre d'affichage des groupes sur mobile : le plus critique d'abord.
const GROUP_ORDER = ['immobilise', 'a_surveiller', 'operationnel']

export default function Dashboard() {
  const { state, addSavedFilter, deleteSavedFilter } = useFleet()
  const { canInstall, installed, promptInstall } = useInstallPrompt()
  const [query, setQuery] = useState('')
  const [activeId, setActiveId] = useState('all')
  const [filterOpen, setFilterOpen] = useState(false)

  const kpis = useMemo(() => fleetKpis(state), [state])
  const health = useMemo(() => fleetHealth(state), [state])
  const enriched = useMemo(() => enrichFleet(state), [state])
  const tags = useMemo(() => fleetTags(state), [state])
  const sites = useMemo(() => fleetSites(state), [state])
  const savedFilters = state.savedFilters || []

  // Critères du filtre actif : filtre rapide, site, étiquette ou filtre enregistré.
  const criteria = useMemo(() => {
    if (activeId === 'immobilise') return { status: 'immobilise' }
    if (activeId === 'service') return { alerts: true }
    if (activeId.startsWith('site:')) return { site: activeId.slice(5) }
    if (activeId.startsWith('tag:')) return { tag: activeId.slice(4) }
    if (activeId.startsWith('saved:')) return savedFilters.find((f) => f.id === activeId.slice(6)) || null
    return null
  }, [activeId, savedFilters])

  const visible = useMemo(
    () =>
      enriched
        .filter((e) => matchFilter(e, criteria))
        .filter((e) => matchQuery(e.vehicle, query))
        .sort((a, b) => {
          const score = (e) =>
            (e.vehicle.status === 'immobilise' ? 100 : 0) + e.alerts.due.length * 10 + e.alerts.soon.length
          return score(b) - score(a)
        }),
    [enriched, criteria, query]
  )

  const groups = useMemo(() => {
    const byStatus = { immobilise: [], a_surveiller: [], operationnel: [] }
    visible.forEach((e) => (byStatus[e.vehicle.status] || byStatus.operationnel).push(e))
    return GROUP_ORDER.map((id) => ({ status: STATUS_BY_ID[id], entries: byStatus[id] || [] })).filter(
      (g) => g.entries.length > 0
    )
  }, [visible])

  const activeLabel = useMemo(() => {
    if (activeId.startsWith('site:')) return activeId.slice(5)
    if (activeId.startsWith('tag:')) return `#${activeId.slice(4)}`
    if (activeId.startsWith('saved:')) return savedFilters.find((f) => f.id === activeId.slice(6))?.label || 'Filtre'
    return QUICK_FILTERS.find((f) => f.id === activeId)?.label || 'Parc'
  }, [activeId, savedFilters])

  return (
    <>
      <PageHeader
        mobileRow={
          // Le wordmark « yokler » occupe la moitié haute de l'image (le jambage du « y »
          // remplit le bas) : léger décalage vers le haut pour s'aligner sur le texte du logo.
          <div className="flex items-center px-4 py-4">
            <span className="relative -top-0.5 flex-1 text-center font-brand text-lg font-bold tracking-tight text-ink">
              Trifleet
            </span>
            <BrandMark className="shrink-0" />
            {/* Le compteur de vélos laisse la place au bouton d'installation quand le navigateur le permet. */}
            <div className="flex flex-1 justify-center">
              {!installed && canInstall && (
                <button
                  type="button"
                  onClick={promptInstall}
                  title="Astuce : ce bouton s'affiche dès que ton navigateur peut installer l'app. Confirme « Installer », puis TriFleet s'ouvre en plein écran et fonctionne hors-ligne."
                  aria-label="Installer l'application"
                  className="grid h-9 w-9 place-items-center rounded-xl bg-surface-2 text-ink ring-1 ring-line active:scale-95"
                >
                  <Download size={17} />
                </button>
              )}
            </div>
          </div>
        }
      >
        <div className="mx-auto w-full max-w-2xl pb-3 lg:max-w-none lg:pt-4">
          <div className="relative px-4">
            <Search size={17} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-subtle" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="ID, modèle, site, n° de série ou étiquette…"
              className="input pl-9"
            />
          </div>

          {/* Filtres : une seule ligne, défilement horizontal au doigt (bord-à-bord sur mobile). */}
          <div className="no-scrollbar mt-3 flex flex-nowrap gap-2 overflow-x-auto overscroll-x-contain px-4">
            {QUICK_FILTERS.map((f) => (
              <Chip key={f.id} active={activeId === f.id} onClick={() => setActiveId(f.id)} className="shrink-0">
                {f.id === 'service' && <ListFilter size={13} />}
                {f.label}
              </Chip>
            ))}
            {sites.map((s) => (
              <Chip
                key={`site-${s}`}
                active={activeId === `site:${s}`}
                onClick={() => setActiveId(`site:${s}`)}
                className="shrink-0"
              >
                <MapPin size={13} /> {s}
              </Chip>
            ))}
            {tags.map((t) => (
              <Chip
                key={t}
                active={activeId === `tag:${t}`}
                onClick={() => setActiveId(`tag:${t}`)}
                className="shrink-0"
              >
                {t}
              </Chip>
            ))}
            {savedFilters.map((f) => (
              <Chip
                key={f.id}
                active={activeId === `saved:${f.id}`}
                onClick={() => setActiveId(`saved:${f.id}`)}
                className="shrink-0"
              >
                {f.label}
              </Chip>
            ))}
            <button type="button" onClick={() => setFilterOpen(true)} className="chip chip-off shrink-0">
              <Plus size={14} /> Filtre
            </button>
          </div>
        </div>
      </PageHeader>

      <div className="space-y-4 px-4 pt-4 lg:pt-0">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <KpiCard label="Flotte" value={kpis.total} sub={`${kpis.immobilised} immobilisé(s)`} icon={Truck} />
          <KpiCard
            label="Opérationnels"
            value={`${kpis.operationalPct}%`}
            sub={`${kpis.operational}/${kpis.total} en service`}
            accent="text-emerald-600 dark:text-emerald-300"
            icon={Gauge}
          />
          <KpiCard
            label="Tickets ouverts"
            value={kpis.openTickets}
            sub="signalements à traiter"
            accent={kpis.openTickets > 0 ? 'text-amber-600 dark:text-amber-300' : 'text-ink'}
            icon={MessageSquareWarning}
          />
          <KpiCard
            label="Pièces (mois)"
            value={formatMoney(kpis.partsCostThisMonth)}
            sub="coût pièces engagé"
            accent="text-brand-600 dark:text-brand-400"
            icon={BadgeEuro}
          />
        </div>

        {/* Dataviz : répartition par statut (tous écrans) + usure par poste (PC). */}
        <div className="grid gap-4 lg:grid-cols-2">
          <StatusDistribution statusCounts={health.statusCounts} total={health.total} />
          <div className="hidden lg:block">
            <CategoryHealth category={health.category} />
          </div>
        </div>

        <div className="flex items-center justify-between px-1">
          <h2 className="text-xs font-semibold uppercase tracking-wide text-muted">
            {activeId === 'all' ? 'Parc' : activeLabel}
          </h2>
          <span className="font-mono text-xs text-subtle">{visible.length} affiché(s)</span>
        </div>

        {visible.length === 0 ? (
          <EmptyState
            icon={Truck}
            title="Aucun triporteur"
            text={query ? 'Aucun résultat pour cette recherche.' : 'Aucun véhicule ne correspond à ce filtre.'}
          />
        ) : (
          <>
            {/* Mobile : cartes compactes groupées par statut. */}
            <div className="space-y-4 lg:hidden">
              {groups.map(({ status, entries }) => (
                <div key={status.id}>
                  <div className="mb-2 flex items-center gap-2 px-1">
                    <span className={`h-2 w-2 rounded-full ${status.bar}`} />
                    <h3 className="text-xs font-semibold uppercase tracking-wide text-muted">{status.label}</h3>
                    <span className="font-mono text-xs text-subtle">{entries.length}</span>
                  </div>
                  <div className="space-y-2.5">
                    {entries.map(({ vehicle, alerts, openTickets }) => (
                      <VehicleCard
                        key={vehicle.id}
                        vehicle={vehicle}
                        alerts={alerts}
                        openTickets={openTickets}
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* PC : tableau triable pour l'analyse. */}
            <div className="hidden lg:block">
              <FleetTable entries={visible} />
            </div>
          </>
        )}
      </div>

      <FilterSheet
        open={filterOpen}
        onClose={() => setFilterOpen(false)}
        suggestions={tags}
        siteOptions={sites}
        savedFilters={savedFilters}
        onSave={(filter) => {
          const saved = addSavedFilter(filter)
          setActiveId(`saved:${saved.id}`)
        }}
        onDelete={deleteSavedFilter}
      />
    </>
  )
}
