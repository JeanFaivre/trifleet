import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Database,
  Download,
  FileSpreadsheet,
  RotateCcw,
  Share,
  Smartphone,
  Sparkles,
  Truck,
  Upload,
  Wifi
} from 'lucide-react'
import PageHeader from '../components/PageHeader'
import { useFleet } from '../context/FleetContext'
import { useInstallPrompt } from '../hooks/useInstallPrompt'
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

function Section({ title, icon: Icon, children, hint }) {
  return (
    <section className="card overflow-hidden">
      <div className="flex items-center gap-2 border-b border-white/5 px-4 py-3">
        {Icon && <Icon size={16} className="text-brand-400" />}
        <h2 className="text-sm font-bold text-slate-100">{title}</h2>
      </div>
      {hint && <p className="px-4 pt-3 text-xs text-slate-500">{hint}</p>}
      <div className="p-3">{children}</div>
    </section>
  )
}

function Row({ icon: Icon, label, sub, onClick, danger = false, as = 'button', href }) {
  const cls = `flex w-full items-center gap-3 rounded-xl p-3 text-left ring-1 transition active:scale-[0.99] ${
    danger
      ? 'bg-red-500/10 ring-red-500/25 hover:bg-red-500/20'
      : 'bg-shop-900 ring-white/10 hover:bg-shop-800'
  }`
  const content = (
    <>
      <span
        className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${
          danger ? 'bg-red-500/15 text-red-300' : 'bg-white/5 text-slate-300'
        }`}
      >
        <Icon size={18} />
      </span>
      <span className="min-w-0 flex-1">
        <span className={`block text-sm font-semibold ${danger ? 'text-red-200' : 'text-slate-100'}`}>
          {label}
        </span>
        {sub && <span className="block truncate text-xs text-slate-500">{sub}</span>}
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
  const { state, importState, resetToDemo } = useFleet()
  const { canInstall, isIos, installed, promptInstall } = useInstallPrompt()
  const navigate = useNavigate()
  const fileInputRef = useRef(null)
  const [message, setMessage] = useState(null)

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

  return (
    <>
      <PageHeader title="Paramètres" subtitle="Données, sauvegarde & installation" back />

      <div className="space-y-4 px-4 pt-4">
        {message && (
          <div
            className={`rounded-xl px-3.5 py-3 text-sm ring-1 ${
              message.tone === 'error'
                ? 'bg-red-500/15 text-red-200 ring-red-500/30'
                : 'bg-emerald-500/15 text-emerald-200 ring-emerald-500/30'
            }`}
          >
            {message.text}
          </div>
        )}

        {/* Installation PWA */}
        <Section
          title="Installer l'application"
          icon={Smartphone}
          hint="Une fois installée, TriFleet s'ouvre en plein écran et fonctionne hors-ligne."
        >
          <div className="space-y-2">
            {installed ? (
              <div className="flex items-center gap-3 rounded-xl bg-emerald-500/10 p-3 ring-1 ring-emerald-500/25">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-500/15 text-emerald-300">
                  <Sparkles size={18} />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-emerald-200">Application installée</p>
                  <p className="text-xs text-emerald-300/70">TriFleet est lancée en mode application.</p>
                </div>
              </div>
            ) : (
              <>
                {canInstall && (
                  <Row
                    icon={Download}
                    label="Installer l'app"
                    sub="Ajouter TriFleet à l'écran d'accueil (Android / Chrome)"
                    onClick={async () => {
                      const outcome = await promptInstall()
                      if (outcome === 'accepted') notify('Installation lancée.')
                    }}
                  />
                )}

                {/* iOS : pas de beforeinstallprompt → guide manuel */}
                {isIos && (
                  <div className="rounded-xl bg-shop-900 p-3.5 ring-1 ring-white/10">
                    <div className="flex items-center gap-2 text-sm font-semibold text-slate-100">
                      <Share size={16} className="text-brand-400" /> Pour installer sur iPhone / iPad
                    </div>
                    <ol className="mt-2 list-inside list-decimal space-y-1 text-xs text-slate-400">
                      <li>Ouvre le menu <span className="font-semibold text-slate-300">Partager ⎋</span> de Safari</li>
                      <li>Choisis <span className="font-semibold text-slate-300">Sur l'écran d'accueil</span></li>
                      <li>Valide avec <span className="font-semibold text-slate-300">Ajouter</span></li>
                    </ol>
                  </div>
                )}

                {!canInstall && !isIos && (
                  <div className="rounded-xl bg-shop-900 p-3.5 ring-1 ring-white/10">
                    <div className="flex items-center gap-2 text-sm font-semibold text-slate-100">
                      <Download size={16} className="text-brand-400" /> Installer l'app
                    </div>
                    <p className="mt-1.5 text-xs text-slate-400">
                      Ouvre le menu du navigateur puis choisis « Installer l'application » ou « Ajouter à
                      l'écran d'accueil ».
                    </p>
                  </div>
                )}
              </>
            )}
          </div>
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
            <div className="rounded-xl bg-shop-900 p-3 ring-1 ring-white/10">
              <dt className="text-slate-500">Véhicules</dt>
              <dd className="font-mono text-lg font-bold text-slate-100">{state.vehicles.length}</dd>
            </div>
            <div className="rounded-xl bg-shop-900 p-3 ring-1 ring-white/10">
              <dt className="text-slate-500">Interventions</dt>
              <dd className="font-mono text-lg font-bold text-slate-100">{state.logs.length}</dd>
            </div>
            <div className="rounded-xl bg-shop-900 p-3 ring-1 ring-white/10">
              <dt className="text-slate-500">Signalements</dt>
              <dd className="font-mono text-lg font-bold text-slate-100">{state.tickets.length}</dd>
            </div>
            <div className="rounded-xl bg-shop-900 p-3 ring-1 ring-white/10">
              <dt className="text-slate-500">Catégories suivies</dt>
              <dd className="font-mono text-lg font-bold text-slate-100">{CATEGORIES.length}</dd>
            </div>
          </dl>
          <p className="mt-3 px-1 text-[11px] leading-relaxed text-slate-500">
            TriFleet — carnet de suivi de flotte de triporteurs. Données stockées uniquement sur cet
            appareil (localStorage). L'app fonctionne hors-ligne grâce au service worker.
          </p>
          <p className="mt-1 px-1 font-mono text-[11px] text-slate-600">version 1.0.0 · MVP</p>
        </Section>
      </div>
    </>
  )
}
