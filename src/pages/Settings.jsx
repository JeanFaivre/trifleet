import { useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Database,
  Download,
  FileSpreadsheet,
  MapPin,
  Moon,
  Pencil,
  Plus,
  RotateCcw,
  Sun,
  Tag,
  Trash2,
  Truck,
  Upload,
  Wifi
} from 'lucide-react'
import PageHeader from '../components/PageHeader'
import SitePill from '../components/SitePill'
import { useFleet } from '../context/FleetContext'
import { useTheme } from '../context/ThemeContext'
import {
  downloadFile,
  exportJson,
  logsToCsv,
  parseImportedState,
  ticketsToCsv,
  timestampSlug,
  vehiclesToCsv
} from '../lib/transfer'
import { CATEGORIES } from '../lib/constants'
import { fleetSites, fleetTags } from '../lib/selectors'

function Section({ title, icon: Icon, children, hint }) {
  return (
    <section className="card overflow-hidden">
      <div className="flex items-center gap-2 border-b border-line px-4 py-3">
        {Icon && <Icon size={16} className="text-brand-500" />}
        <h2 className="text-sm font-bold text-ink">{title}</h2>
      </div>
      {hint && <p className="px-4 pt-3 text-xs text-subtle">{hint}</p>}
      <div className="p-3">{children}</div>
    </section>
  )
}

function Row({ icon: Icon, label, sub, onClick, danger = false, as = 'button', href }) {
  const cls = `flex w-full items-center gap-3 rounded-xl p-3 text-left ring-1 transition active:scale-[0.99] ${
    danger
      ? 'bg-red-500/10 ring-red-500/25 hover:bg-red-500/20'
      : 'bg-surface-2 ring-line hover:bg-surface'
  }`
  const content = (
    <>
      <span
        className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${
          danger ? 'bg-red-500/15 text-red-600 dark:text-red-300' : 'bg-surface text-muted ring-1 ring-line'
        }`}
      >
        <Icon size={18} />
      </span>
      <span className="min-w-0 flex-1">
        <span className={`block text-sm font-semibold ${danger ? 'text-red-600 dark:text-red-300' : 'text-ink'}`}>
          {label}
        </span>
        {sub && <span className="block truncate text-xs text-subtle">{sub}</span>}
      </span>
    </>
  )

  if (as === 'a') {
    return (
      <a href={href} className={cls}>
        {content}
      </a>
    )
  }
  return (
    <button type="button" onClick={onClick} className={cls}>
      {content}
    </button>
  )
}

export default function Settings() {
  const { state, importState, resetToDemo, removeTag, addSite, renameSite, removeSite } = useFleet()
  const { theme, toggle } = useTheme()
  const navigate = useNavigate()
  const fileInputRef = useRef(null)
  const [message, setMessage] = useState(null)
  const [siteDraft, setSiteDraft] = useState('')

  const tags = useMemo(() => fleetTags(state, { includeRetired: true }), [state])
  const tagCounts = useMemo(() => {
    const counts = {}
    state.vehicles.forEach((v) => (v.tags || []).forEach((t) => (counts[t] = (counts[t] || 0) + 1)))
    return counts
  }, [state])

  const sites = useMemo(() => fleetSites(state, { includeRetired: true }), [state])
  const siteCounts = useMemo(() => {
    const counts = {}
    state.vehicles.forEach((v) => {
      if (v.site) counts[v.site] = (counts[v.site] || 0) + 1
    })
    return counts
  }, [state])

  const notify = (text, tone = 'ok') => {
    setMessage({ text, tone })
    setTimeout(() => setMessage(null), 4000)
  }

  const handleImportClick = () => fileInputRef.current?.click()

  const handleFile = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = '' // permet de réimporter le même fichier
    if (!file) return
    try {
      const text = await file.text()
      const next = parseImportedState(text)
      importState(next)
      notify(
        `Import réussi : ${next.vehicles.length} véhicule(s), ${next.logs.length} intervention(s).`
      )
    } catch (err) {
      notify(err.message || 'Import impossible.', 'error')
    }
  }

  const handleReset = () => {
    if (window.confirm('Réinitialiser toutes les données avec le jeu de démonstration ? Cette action écrase les données locales.')) {
      resetToDemo()
      notify('Données réinitialisées avec le jeu de démonstration.')
    }
  }

  const handleRemoveTag = (tag) => {
    if (window.confirm(`Retirer l'étiquette « ${tag} » de tous les véhicules du parc ?`)) {
      removeTag(tag)
      notify(`Étiquette « ${tag} » retirée du parc.`)
    }
  }

  const handleAddSite = (e) => {
    e.preventDefault()
    const value = siteDraft.trim()
    if (!value) return
    addSite(value)
    setSiteDraft('')
    notify(`Site « ${value} » ajouté.`)
  }

  const handleRenameSite = (site) => {
    const next = window.prompt(`Renommer le site « ${site} »`, site)
    if (next == null) return
    const value = next.trim()
    if (!value || value === site) return
    renameSite(site, value)
    notify(`Site renommé en « ${value} ».`)
  }

  const handleRemoveSite = (site) => {
    if (window.confirm(`Retirer le site « ${site} » ? Il sera aussi effacé des véhicules qui l'utilisent.`)) {
      removeSite(site)
      notify(`Site « ${site} » retiré du parc.`)
    }
  }

  return (
    <>
      <PageHeader title="Paramètres" subtitle="Données, export & sauvegarde" />

      <div className="space-y-4 px-4 pt-4 lg:pt-0">
        {message && (
          <div
            className={`rounded-xl px-3.5 py-3 text-sm ring-1 ${
              message.tone === 'error'
                ? 'bg-red-500/10 text-red-600 ring-red-500/25 dark:text-red-300'
                : 'bg-emerald-500/10 text-emerald-600 ring-emerald-500/25 dark:text-emerald-300'
            }`}
          >
            {message.text}
          </div>
        )}

        {/* Apparence */}
        <Section title="Apparence" icon={theme === 'dark' ? Moon : Sun} hint="Thème clair par défaut, bascule sombre pour l'usage terrain.">
          <Row
            icon={theme === 'dark' ? Sun : Moon}
            label={theme === 'dark' ? 'Passer en thème clair' : 'Passer en thème sombre'}
            sub="Le choix est conservé sur cet appareil"
            onClick={toggle}
          />
        </Section>

        {/* Gestion du parc (admin) */}
        <Section
          title="Parc de triporteurs"
          icon={Truck}
          hint="Ajouter des véhicules, modifier leurs informations ou les réformer."
        >
          <Row
            icon={Truck}
            label="Gestion du parc"
            sub={`${state.vehicles.length} véhicule(s) — ajout, édition, réforme`}
            onClick={() => navigate('/admin')}
          />
        </Section>

        {/* Sites d'affectation (multi-site) */}
        <Section
          title="Sites d'affectation"
          icon={MapPin}
          hint="Sépare le parc par lieu. Les sites alimentent le filtre par site du tableau de bord."
        >
          <form onSubmit={handleAddSite} className="mb-3 flex gap-2">
            <input
              type="text"
              value={siteDraft}
              onChange={(e) => setSiteDraft(e.target.value)}
              placeholder="Ex : Dépôt Nord"
              className="input"
            />
            <button type="submit" className="btn btn-primary px-3" aria-label="Ajouter le site">
              <Plus size={16} />
            </button>
          </form>
          {sites.length === 0 ? (
            <p className="px-1 text-xs text-subtle">
              Aucun site pour l'instant. Ajoute-en ci-dessus ou depuis la fiche d'un véhicule.
            </p>
          ) : (
            <div className="space-y-2">
              {sites.map((site) => (
                <div key={site} className="flex items-center gap-3 rounded-xl bg-surface-2 p-2.5 ring-1 ring-line">
                  <SitePill site={site} />
                  <span className="flex-1 font-mono text-xs text-subtle">{siteCounts[site] || 0} véhicule(s)</span>
                  <button
                    type="button"
                    onClick={() => handleRenameSite(site)}
                    className="btn btn-ghost px-2.5 py-2"
                    aria-label={`Renommer le site ${site}`}
                  >
                    <Pencil size={15} />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRemoveSite(site)}
                    className="btn btn-danger px-2.5 py-2"
                    aria-label={`Retirer le site ${site}`}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </Section>

        {/* Étiquettes */}
        <Section
          title="Étiquettes"
          icon={Tag}
          hint="Les étiquettes sont libres : crée-les depuis un véhicule, elles servent ensuite de filtres sur le tableau de bord."
        >
          {tags.length === 0 ? (
            <p className="px-3 py-2 text-xs text-subtle">
              Aucune étiquette pour l'instant. Ajoute-en depuis la fiche d'un véhicule.
            </p>
          ) : (
            <div className="space-y-2">
              {tags.map((tag) => (
                <div key={tag} className="flex items-center gap-3 rounded-xl bg-surface-2 p-2.5 ring-1 ring-line">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-500/15 px-2.5 py-1 text-xs font-semibold text-brand-600 ring-1 ring-brand-500/40 dark:text-brand-300">
                    <Tag size={12} /> {tag}
                  </span>
                  <span className="flex-1 font-mono text-xs text-subtle">{tagCounts[tag] || 0} véhicule(s)</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveTag(tag)}
                    className="btn btn-danger px-2.5 py-2"
                    aria-label={`Retirer l'étiquette ${tag}`}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </Section>

        {/* Export */}
        <Section title="Export" icon={FileSpreadsheet} hint="Fichiers prêts pour la compta et le reporting flotte.">
          <div className="space-y-2">
            <Row
              icon={FileSpreadsheet}
              label="Interventions (CSV)"
              sub={`${state.logs.length} ligne(s) — pièces, coûts, temps, technicien`}
              onClick={() => {
                downloadFile(`trifleet-interventions-${timestampSlug()}.csv`, logsToCsv(state), 'text/csv;charset=utf-8')
                notify('Export CSV des interventions généré.')
              }}
            />
            <Row
              icon={FileSpreadsheet}
              label="Parc de triporteurs (CSV)"
              sub={`${state.vehicles.length} véhicule(s) — inventaire complet`}
              onClick={() => {
                downloadFile(`trifleet-parc-${timestampSlug()}.csv`, vehiclesToCsv(state), 'text/csv;charset=utf-8')
                notify('Export CSV du parc généré.')
              }}
            />
            <Row
              icon={FileSpreadsheet}
              label="Signalements (CSV)"
              sub={`${state.tickets.length} signalement(s) — gravité, statut`}
              onClick={() => {
                downloadFile(`trifleet-signalements-${timestampSlug()}.csv`, ticketsToCsv(state), 'text/csv;charset=utf-8')
                notify('Export CSV des signalements généré.')
              }}
            />
          </div>
        </Section>

        {/* Sauvegarde complète */}
        <Section
          title="Sauvegarde locale"
          icon={Database}
          hint="Le JSON contient l'intégralité des données : utile pour changer d'appareil."
        >
          <div className="space-y-2">
            <Row
              icon={Download}
              label="Exporter en JSON"
              sub="Sauvegarde complète (véhicules + historiques)"
              onClick={() => {
                downloadFile(`trifleet-sauvegarde-${timestampSlug()}.json`, exportJson(state), 'application/json')
                notify('Sauvegarde JSON exportée.')
              }}
            />
            <Row
              icon={Upload}
              label="Importer un JSON"
              sub="Restaure une sauvegarde (remplace les données actuelles)"
              onClick={handleImportClick}
            />
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleFile}
              className="hidden"
            />
          </div>
        </Section>

        {/* Zone sensible */}
        <Section title="Zone sensible" icon={RotateCcw}>
          <Row
            icon={RotateCcw}
            label="Réinitialiser avec la démo"
            sub="Écrase les données locales par 3 triporteurs fictifs"
            onClick={handleReset}
            danger
          />
        </Section>

        {/* À propos */}
        <Section title="À propos" icon={Wifi}>
          <dl className="grid grid-cols-2 gap-2 text-xs">
            <div className="rounded-xl bg-surface-2 p-3 ring-1 ring-line">
              <dt className="text-subtle">Véhicules</dt>
              <dd className="font-mono text-lg font-bold text-ink">{state.vehicles.length}</dd>
            </div>
            <div className="rounded-xl bg-surface-2 p-3 ring-1 ring-line">
              <dt className="text-subtle">Interventions</dt>
              <dd className="font-mono text-lg font-bold text-ink">{state.logs.length}</dd>
            </div>
            <div className="rounded-xl bg-surface-2 p-3 ring-1 ring-line">
              <dt className="text-subtle">Signalements</dt>
              <dd className="font-mono text-lg font-bold text-ink">{state.tickets.length}</dd>
            </div>
            <div className="rounded-xl bg-surface-2 p-3 ring-1 ring-line">
              <dt className="text-subtle">Catégories suivies</dt>
              <dd className="font-mono text-lg font-bold text-ink">{CATEGORIES.length}</dd>
            </div>
          </dl>
          <p className="mt-3 px-1 text-[11px] leading-relaxed text-subtle">
            TriFleet — carnet de suivi de flotte de triporteurs pour Yokler. Données stockées uniquement sur cet
            appareil (localStorage). L'app fonctionne hors-ligne grâce au service worker.
          </p>
          <p className="mt-1 px-1 font-mono text-[11px] text-subtle">version 1.0.0 · MVP</p>
        </Section>
      </div>
    </>
  )
}
