// Sélecteurs dérivés : historique, alertes préventives, KPI flotte.
import { CATEGORIES, ALERT_THRESHOLDS } from './constants'
import { isCurrentMonth } from './format'

const byDateDesc = (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()

export function partsCost(parts = []) {
  return parts.reduce((sum, p) => sum + Number(p.qty || 1) * Number(p.unit_cost || 0), 0)
}

export function logsForVehicle(state, vehicleId) {
  return state.logs.filter((l) => l.vehicle_id === vehicleId).sort(byDateDesc)
}

export function ticketsForVehicle(state, vehicleId) {
  return state.tickets.filter((t) => t.vehicle_id === vehicleId).sort(byDateDesc)
}

/** Fusion interventions + signalements, du plus récent au plus ancien. */
export function timelineForVehicle(state, vehicleId) {
  const logs = logsForVehicle(state, vehicleId).map((l) => ({ ...l, kind: 'log' }))
  const tickets = ticketsForVehicle(state, vehicleId).map((t) => ({ ...t, kind: 'ticket' }))
  return [...logs, ...tickets].sort(byDateDesc)
}

export function openTicketsForVehicle(state, vehicleId) {
  return ticketsForVehicle(state, vehicleId).filter((t) => !t.resolved)
}

export function vehicleById(state, id) {
  return state.vehicles.find((v) => v.id === id) || null
}

/** Un véhicule réformé (archivé) sort du parc actif : il n'apparaît plus dans la flotte. */
export function isActiveVehicle(vehicle) {
  return !vehicle?.retired
}

/** Véhicules en service (hors véhicules réformés). */
export function activeVehicles(state) {
  return state.vehicles.filter(isActiveVehicle)
}

/** Véhicules réformés (archivés). */
export function retiredVehicles(state) {
  return state.vehicles.filter((v) => v.retired)
}

/** Étiquettes distinctes utilisées par le parc (tri alphabétique, locale FR). */
export function fleetTags(state, { includeRetired = false } = {}) {
  const vehicles = includeRetired ? state.vehicles : activeVehicles(state)
  const set = new Set()
  vehicles.forEach((v) => (v.tags || []).forEach((t) => set.add(t)))
  return [...set].sort((a, b) => a.localeCompare(b, 'fr'))
}

/**
 * Lieux d'affectation : union de la liste gérée (Paramètres) et des sites
 * effectivement utilisés par les véhicules. Tri alphabétique (locale FR).
 */
export function fleetSites(state, { includeRetired = false } = {}) {
  const vehicles = includeRetired ? state.vehicles : activeVehicles(state)
  const set = new Set(state.sites || [])
  vehicles.forEach((v) => {
    if (v.site) set.add(v.site)
  })
  return [...set].sort((a, b) => a.localeCompare(b, 'fr'))
}

/**
 * Entrée « enrichie » : véhicule + alertes préventives + tickets ouverts.
 * Calculée une seule fois pour toute la flotte active (dashboard).
 */
export function enrichFleet(state) {
  return activeVehicles(state).map((v) => {
    const logs = logsForVehicle(state, v.id)
    return {
      vehicle: v,
      alerts: alertSummary(v, logs),
      openTickets: openTicketsForVehicle(state, v.id).length
    }
  })
}

/** Vrai si l'entrée enrichie satisfait les critères d'un filtre d'affichage. */
export function matchFilter(entry, filter) {
  if (!filter) return true
  const { vehicle, alerts } = entry
  if (filter.status && filter.status !== 'all' && vehicle.status !== filter.status) return false
  if (filter.site && vehicle.site !== filter.site) return false
  if (filter.tag && !(vehicle.tags || []).includes(filter.tag)) return false
  if (filter.alerts && alerts.due.length === 0 && alerts.soon.length === 0) return false
  return true
}

/** Vrai si le véhicule correspond à la recherche libre (ID, nom, plaque, série, site, étiquettes). */
export function matchQuery(vehicle, query) {
  const q = String(query || '').trim().toLowerCase()
  if (!q) return true
  return [vehicle.id, vehicle.name, vehicle.plate, vehicle.brand_model, vehicle.serial_number, vehicle.site]
    .filter(Boolean)
    .concat(vehicle.tags || [])
    .some((field) => String(field).toLowerCase().includes(q))
}

/**
 * État d'usure par catégorie pour un véhicule : km parcourus depuis la
 * dernière intervention de chaque catégorie, comparés à l'intervalle recommandé.
 */
export function categoryStatuses(vehicle, logs) {
  if (!vehicle) return []
  return CATEGORIES.map((cat) => {
    const matching = logs.filter((l) => (l.entries || []).some((e) => e.category === cat.id))
    const last = matching.length ? matching[0] : null // logs déjà triés desc
    const refKm = last ? Number(last.odometer_at_service || 0) : 0
    const kmSince = Math.max(0, Number(vehicle.odometer_km || 0) - refKm)
    const ratio = cat.intervalKm ? kmSince / cat.intervalKm : 0

    let level = 'ok'
    if (ratio >= ALERT_THRESHOLDS.due) level = 'due'
    else if (ratio >= ALERT_THRESHOLDS.soon) level = 'soon'

    return {
      id: cat.id,
      label: cat.label,
      short: cat.short,
      intervalKm: cat.intervalKm,
      lastLog: last,
      lastDate: last ? last.date : null,
      kmSince,
      ratio,
      remainingKm: cat.intervalKm - kmSince,
      level
    }
  })
}

export function alertSummary(vehicle, logs) {
  const statuses = categoryStatuses(vehicle, logs)
  return {
    statuses,
    due: statuses.filter((s) => s.level === 'due'),
    soon: statuses.filter((s) => s.level === 'soon')
  }
}

/** KPI du tableau de bord flotte (véhicules réformés exclus). */
export function fleetKpis(state) {
  const fleet = activeVehicles(state)
  const total = fleet.length
  const operational = fleet.filter((v) => v.status === 'operationnel').length
  const immobilised = fleet.filter((v) => v.status === 'immobilise').length
  const openTickets = state.tickets.filter((t) => !t.resolved).length

  const partsCostThisMonth = state.logs
    .filter((l) => isCurrentMonth(l.date))
    .reduce((sum, l) => sum + partsCost(l.parts_used), 0)

  return {
    total,
    operational,
    immobilised,
    operationalPct: total ? Math.round((operational / total) * 100) : 0,
    openTickets,
    partsCostThisMonth
  }
}

/**
 * Santé de la flotte pour la dataviz du dashboard :
 * répartition par statut + usure moyenne par catégorie (part de l'intervalle).
 */
export function fleetHealth(state) {
  const fleet = activeVehicles(state)
  const statusCounts = { operationnel: 0, a_surveiller: 0, immobilise: 0 }
  const agg = {}
  CATEGORIES.forEach((c) => (agg[c.id] = { due: 0, soon: 0, ok: 0, ratioSum: 0 }))

  fleet.forEach((v) => {
    statusCounts[v.status] = (statusCounts[v.status] || 0) + 1
    categoryStatuses(v, logsForVehicle(state, v.id)).forEach((s) => {
      const a = agg[s.id]
      a.ratioSum += Math.min(s.ratio, 1.5)
      if (s.level === 'due') a.due += 1
      else if (s.level === 'soon') a.soon += 1
      else a.ok += 1
    })
  })

  const n = fleet.length || 1
  const category = CATEGORIES.map((cat) => ({
    ...cat,
    ...agg[cat.id],
    avgRatio: agg[cat.id].ratioSum / n
  }))

  return { total: fleet.length, statusCounts, category }
}
