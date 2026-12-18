// Export / import des données : CSV (compta, reporting) et JSON (sauvegarde complète).
import { CATEGORY_BY_ID, TYPE_BY_ID, SEVERITY_BY_ID, STATUS_BY_ID } from './constants'
import { partsCost } from './selectors'
import { formatDateTime } from './format'
import { normalizeState } from './storage'

function csvCell(value) {
  const s = value == null ? '' : String(value)
  if (/[";\n\r]/.test(s)) return '"' + s.replace(/"/g, '""') + '"'
  return s
}

/** CSV des interventions, une ligne par intervention (séparateur « ; » pour Excel FR). */
export function logsToCsv(state) {
  const header = [
    'Date',
    'Vehicule',
    'ID',
    'Type',
    'Categorie',
    'Km intervention',
    'Description',
    'Diagnostic',
    'Pieces',
    'Cout pieces (EUR)',
    'Duree (min)',
    'Technicien',
    'Prochaine echeance km',
    'Prochaine echeance date'
  ]

  const rows = [...state.logs]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .map((log) => {
      const vehicle = state.vehicles.find((v) => v.id === log.vehicle_id)
      const entries = log.entries || []
      const parts = (log.parts_used || [])
        .map((p) => `${p.name}${p.qty && Number(p.qty) !== 1 ? ` x${p.qty}` : ''}`)
        .join(' | ')
      return [
        formatDateTime(log.date),
        vehicle ? vehicle.name || vehicle.id : log.vehicle_id,
        log.vehicle_id,
        entries.map((e) => TYPE_BY_ID[e.type]?.label || e.type).join(' | '),
        entries.map((e) => CATEGORY_BY_ID[e.category]?.label || e.category).join(' | '),
        log.odometer_at_service,
        entries.map((e) => e.description).filter(Boolean).join(' | '),
        log.diagnostic || '',
        parts,
        partsCost(log.parts_used).toFixed(2),
        log.labor_minutes || 0,
        log.technician || '',
        log.next_due_km || '',
        log.next_due_date ? formatDateTime(log.next_due_date) : ''
      ].map(csvCell).join(';')
    })

  return [header.join(';'), ...rows].join('\r\n')
}

/** CSV des signalements. */
export function ticketsToCsv(state) {
  const header = ['Date', 'Vehicule', 'ID', 'Severite', 'Signale par', 'Defaut', 'Resolu']
  const rows = [...state.tickets]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .map((t) => {
      const vehicle = state.vehicles.find((v) => v.id === t.vehicle_id)
      return [
        formatDateTime(t.date),
        vehicle ? vehicle.name || vehicle.id : t.vehicle_id,
        t.vehicle_id,
        SEVERITY_BY_ID[t.severity]?.label || t.severity,
        t.reporter || '',
        t.note,
        t.resolved ? 'Oui' : 'Non'
      ].map(csvCell).join(';')
    })
  return [header.join(';'), ...rows].join('\r\n')
}

/** CSV du parc (inventaire triporteurs). */
export function vehiclesToCsv(state) {
  const header = [
    'ID',
    'Nom',
    'Site',
    'Immatriculation',
    'Marque / Modele',
    'N° serie cadre',
    'Motorisation',
    'Batterie',
    'Km',
    'Statut',
    'Etiquettes',
    'Affecte a'
  ]
  const rows = state.vehicles.map((v) =>
    [
      v.id,
      v.name,
      v.site,
      v.plate,
      v.brand_model,
      v.serial_number,
      v.motor_type,
      v.battery_serial,
      v.odometer_km,
      STATUS_BY_ID[v.status]?.label || v.status,
      (v.tags || []).join(' | '),
      v.assigned_to
    ].map(csvCell).join(';')
  )
  return [header.join(';'), ...rows].join('\r\n')
}

export function exportJson(state) {
  return JSON.stringify({ ...normalizeState(state), exported_at: new Date().toISOString() }, null, 2)
}

/** Valide et normalise un JSON importé. Lève une erreur explicite si invalide. */
export function parseImportedState(text) {
  let parsed
  try {
    parsed = JSON.parse(text)
  } catch {
    throw new Error('Fichier JSON illisible.')
  }
  if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.vehicles)) {
    throw new Error('Format non reconnu : le fichier ne contient pas de flotte valide.')
  }
  return normalizeState(parsed)
}

/** Déclenche un téléchargement navigateur. */
export function downloadFile(filename, content, mime = 'text/plain;charset=utf-8') {
  // BOM UTF-8 pour un affichage correct des accents dans Excel.
  const payload = mime.includes('csv') ? '\uFEFF' + content : content
  const blob = new Blob([payload], { type: mime })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function timestampSlug() {
  const d = new Date()
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}`
}
