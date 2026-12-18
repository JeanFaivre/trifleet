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
    logs: (Array.isArray(state.logs) ? state.logs : []).map(normalizeLog),
    tickets: Array.isArray(state.tickets) ? state.tickets : [],
    savedFilters: Array.isArray(state.savedFilters) ? state.savedFilters : [],
    sites: Array.isArray(state.sites) ? state.sites.map((s) => String(s).trim()).filter(Boolean) : []
  }
}

/**
 * Garantit qu'une intervention porte un tableau `entries` (une ligne par couple
 * type × catégorie, avec son descriptif). Migre l'ancien format plat
 * (`type` / `category` / `description` uniques) vers ce nouveau format.
 */
export function normalizeLog(log) {
  const l = log && typeof log === 'object' ? log : {}
  let entries
  if (Array.isArray(l.entries)) {
    entries = l.entries
      .filter((e) => e && typeof e === 'object')
      .map((e) => ({
        type: e.type || null,
        category: e.category || null,
        description: e.description || ''
      }))
  } else if (l.type || l.category) {
    entries = [{ type: l.type || null, category: l.category || null, description: l.description || '' }]
  } else {
    entries = []
  }
  return { ...l, entries, diagnostic: l.diagnostic || '' }
}


/** Garantit la présence des champs optionnels d'un véhicule (archivage, site, étiquettes). */
export function normalizeVehicle(vehicle) {
  const v = vehicle && typeof vehicle === 'object' ? vehicle : {}
  return {
    retired: false,
    retired_at: null,
    ...v,
    site: typeof v.site === 'string' ? v.site : '',
    tags: Array.isArray(v.tags) ? v.tags.filter(Boolean) : []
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
