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

/**
 * État d'usure par catégorie pour un véhicule : km parcourus depuis la
 * dernière intervention de chaque catégorie, comparés à l'intervalle recommandé.
 */
export function categoryStatuses(vehicle, logs) {
  if (!vehicle) return []
  return CATEGORIES.map((cat) => {
    const matching = logs.filter((l) => l.category === cat.id)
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
