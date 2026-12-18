// Constantes métier : statuts, catégories, types d'intervention, sévérités.
// Chaque entrée porte son libellé + ses classes Tailwind (compatibles clair/sombre).

export const STATUSES = [
  {
    id: 'operationnel',
    label: 'Opérationnel',
    short: 'Opé.',
    hex: '#10b981',
    badge: 'bg-emerald-500/15 text-emerald-600 ring-emerald-500/30 dark:text-emerald-300',
    dot: 'bg-emerald-400',
    bar: 'bg-emerald-500'
  },
  {
    id: 'a_surveiller',
    label: 'À surveiller',
    short: 'Surv.',
    hex: '#f59e0b',
    badge: 'bg-amber-500/15 text-amber-600 ring-amber-500/30 dark:text-amber-300',
    dot: 'bg-amber-400',
    bar: 'bg-amber-500'
  },
  {
    id: 'immobilise',
    label: 'Immobilisé',
    short: 'Immo.',
    hex: '#ef4444',
    badge: 'bg-red-500/15 text-red-600 ring-red-500/30 dark:text-red-300',
    dot: 'bg-red-400',
    bar: 'bg-red-500'
  }
]

export const STATUS_BY_ID = Object.fromEntries(STATUSES.map((s) => [s.id, s]))

export const CATEGORIES = [
  { id: 'direction_pivots', label: 'Direction / Pivots', short: 'Direction', intervalKm: 500 },
  { id: 'freinage', label: 'Freinage', short: 'Freinage', intervalKm: 500 },
  { id: 'transmission', label: 'Transmission', short: 'Transmission', intervalKm: 1000 },
  { id: 'roues_pneus', label: 'Roues / Pneus', short: 'Roues', intervalKm: 1000 },
  { id: 'elec_batterie', label: 'Élec / Batterie', short: 'Élec', intervalKm: 2000 },
  { id: 'chassis_caisse', label: 'Châssis / Caisse', short: 'Châssis', intervalKm: 5000 }
]

export const CATEGORY_BY_ID = Object.fromEntries(CATEGORIES.map((c) => [c.id, c]))

export const MAINT_TYPES = [
  { id: 'preventif', label: 'Préventif', badge: 'bg-cyan-500/15 text-cyan-600 ring-cyan-500/30 dark:text-cyan-300' },
  { id: 'curatif', label: 'Curatif', badge: 'bg-violet-500/15 text-violet-600 ring-violet-500/30 dark:text-violet-300' },
  { id: 'casse_accident', label: 'Casse / Accident', badge: 'bg-red-500/15 text-red-600 ring-red-500/30 dark:text-red-300' },
  { id: 'controle', label: 'Contrôle', badge: 'bg-slate-500/15 text-slate-600 ring-slate-500/30 dark:text-slate-300' }
]

export const TYPE_BY_ID = Object.fromEntries(MAINT_TYPES.map((t) => [t.id, t]))

export const SEVERITIES = [
  { id: 'basse', label: 'Basse', hex: '#3b82f6', badge: 'bg-blue-500/15 text-blue-600 ring-blue-500/30 dark:text-blue-300' },
  { id: 'moyenne', label: 'Moyenne', hex: '#f59e0b', badge: 'bg-amber-500/15 text-amber-600 ring-amber-500/30 dark:text-amber-300' },
  { id: 'critique', label: 'Critique', hex: '#ef4444', badge: 'bg-red-500/15 text-red-600 ring-red-500/30 dark:text-red-300' }
]

export const SEVERITY_BY_ID = Object.fromEntries(SEVERITIES.map((s) => [s.id, s]))

// Seuils d'usure pour les alertes préventives (part de l'intervalle km).
export const ALERT_THRESHOLDS = { soon: 0.8, due: 1 }
