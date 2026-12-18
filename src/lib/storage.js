// Persistance locale (localStorage). Aucun backend : le carnet vit sur l'appareil.
import { buildSeedState } from './seed'

const STORAGE_KEY = 'trifleet.state.v1'

/** Normalise un état pour garantir la présence des tableaux attendus. */
export function normalizeState(input) {
  const state = input && typeof input === 'object' ? input : {}
  return {
    version: 1,
    seeded_at: state.seeded_at || null,
    vehicles: (Array.isArray(state.vehicles) ? state.vehicles : []).map(normalizeVehicle),
    logs: Array.isArray(state.logs) ? state.logs : [],
    tickets: Array.isArray(state.tickets) ? state.tickets : []
  }
}

/** Garantit la présence des champs optionnels d'un véhicule (dont l'archivage). */
export function normalizeVehicle(vehicle) {
  const v = vehicle && typeof vehicle === 'object' ? vehicle : {}
  return {
    retired: false,
    retired_at: null,
    ...v
  }
}

/** Lecture ; retourne `null` si rien n'est stocké (premier lancement). */
export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    return normalizeState(JSON.parse(raw))
  } catch (err) {
    console.warn('[TriFleet] Lecture du stockage local impossible :', err)
    return null
  }
}

export function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    return true
  } catch (err) {
    console.warn('[TriFleet] Écriture du stockage local impossible :', err)
    return false
  }
}

/** État initial : jeu de démonstration si aucun stockage existant. */
export function initialState() {
  return loadState() || normalizeState(buildSeedState())
}

export { buildSeedState }
