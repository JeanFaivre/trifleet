// Constantes métier : statuts, catégories, types d'intervention, sévérités.
// Chaque entrée porte son libellé + ses classes Tailwind pour rester cohérent côté UI.

export const STATUSES = [
  {
    id: 'operationnel',
    label: 'Opérationnel',
    hex: '#34d399',
    badge: 'bg-emerald-500/15 text-emerald-300 ring-emerald-500/30',
    dot: 'bg-emerald-400'
  },
  {
    id: 'a_surveiller',
    label: 'À surveiller',
    hex: '#fbbf24',
    badge: 'bg-amber-500/15 text-amber-300 ring-amber-500/30',
    dot: 'bg-amber-400'
  },
  {
    id: 'immobilise',
    label: 'Immobilisé',
    hex: '#f87171',
    badge: 'bg-red-500/15 text-red-300 ring-red-500/30',
    dot: 'bg-red-400'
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
  { id: 'preventif', label: 'Préventif', badge: 'bg-cyan-500/15 text-cyan-300 ring-cyan-500/30' },
  { id: 'curatif', label: 'Curatif', badge: 'bg-violet-500/15 text-violet-300 ring-violet-500/30' },
  { id: 'casse_accident', label: 'Casse / Accident', badge: 'bg-red-500/15 text-red-300 ring-red-500/30' },
  { id: 'controle', label: 'Contrôle', badge: 'bg-slate-500/15 text-slate-300 ring-slate-500/30' }
]

export const TYPE_BY_ID = Object.fromEntries(MAINT_TYPES.map((t) => [t.id, t]))

export const SEVERITIES = [
  { id: 'basse', label: 'Basse', hex: '#60a5fa', badge: 'bg-blue-500/15 text-blue-300 ring-blue-500/30' },
  { id: 'moyenne', label: 'Moyenne', hex: '#fbbf24', badge: 'bg-amber-500/15 text-amber-300 ring-amber-500/30' },
  { id: 'critique', label: 'Critique', hex: '#f87171', badge: 'bg-red-500/15 text-red-300 ring-red-500/30' }
]

export const SEVERITY_BY_ID = Object.fromEntries(SEVERITIES.map((s) => [s.id, s]))

// Seuils d'usure pour les alertes préventives (part de l'intervalle km).
export const ALERT_THRESHOLDS = { soon: 0.8, due: 1 }
