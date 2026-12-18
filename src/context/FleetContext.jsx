// Contexte flotte : source de vérité unique (véhicules, interventions, tickets)
// + persistance automatique dans localStorage à chaque mutation.
import { createContext, useContext, useEffect, useMemo, useReducer } from 'react'
import { initialState, saveState, buildSeedState, normalizeState, normalizeVehicle } from '../lib/storage'
import { uid, nowIso } from '../lib/format'

const FleetContext = createContext(null)

function reducer(state, action) {
  switch (action.type) {
    case 'replace':
      return normalizeState(action.state)

    case 'addLog': {
      const { log, vehiclePatch } = action
      return {
        ...state,
        logs: [log, ...state.logs],
        vehicles: state.vehicles.map((v) => (v.id === log.vehicle_id ? { ...v, ...vehiclePatch } : v))
      }
    }

    case 'updateLog':
      return {
        ...state,
        logs: state.logs.map((l) => (l.id === action.id ? { ...l, ...action.patch } : l))
      }

    case 'deleteLog':
      return { ...state, logs: state.logs.filter((l) => l.id !== action.id) }

    case 'addTicket':
      return { ...state, tickets: [action.ticket, ...state.tickets] }

    case 'updateTicket':
      return {
        ...state,
        tickets: state.tickets.map((t) => (t.id === action.id ? { ...t, ...action.patch } : t))
      }

    case 'deleteTicket':
      return { ...state, tickets: state.tickets.filter((t) => t.id !== action.id) }

    case 'updateVehicle':
      return {
        ...state,
        vehicles: state.vehicles.map((v) => (v.id === action.id ? { ...v, ...action.patch } : v))
      }

    case 'addVehicle':
      return { ...state, vehicles: [...state.vehicles, normalizeVehicle(action.vehicle)] }

    case 'deleteVehicle':
      return {
        ...state,
        vehicles: state.vehicles.filter((v) => v.id !== action.id),
        logs: state.logs.filter((l) => l.vehicle_id !== action.id),
        tickets: state.tickets.filter((t) => t.vehicle_id !== action.id)
      }

    case 'addFilter':
      return { ...state, savedFilters: [...(state.savedFilters || []), action.filter] }

    case 'deleteFilter':
      return { ...state, savedFilters: (state.savedFilters || []).filter((f) => f.id !== action.id) }

    case 'removeTag':
      return {
        ...state,
        vehicles: state.vehicles.map((v) => ({
          ...v,
          tags: (v.tags || []).filter((t) => t !== action.tag)
        }))
      }

    case 'addSite':
      return { ...state, sites: [...new Set([...(state.sites || []), action.name])] }

    case 'renameSite':
      return {
        ...state,
        sites: (state.sites || []).map((s) => (s === action.from ? action.to : s)),
        vehicles: state.vehicles.map((v) => (v.site === action.from ? { ...v, site: action.to } : v))
      }

    case 'removeSite':
      return {
        ...state,
        sites: (state.sites || []).filter((s) => s !== action.name),
        vehicles: state.vehicles.map((v) => (v.site === action.name ? { ...v, site: '' } : v))
      }

    case 'reset':
      return normalizeState(buildSeedState())

    default:
      return state
  }
}

export function FleetProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, undefined, initialState)

  // Persistance automatique
  useEffect(() => {
    saveState(state)
  }, [state])

  const api = useMemo(
    () => ({
      /** Ajoute une intervention. Met à jour le km du véhicule (et son statut si demandé). */
      addMaintenanceLog(input) {
        const { update_status: statusPatch, ...fields } = input
        const entries = (fields.entries || [])
          .filter((e) => e && e.type && e.category)
          .map((e) => ({
            type: e.type,
            category: e.category,
            description: (e.description || '').trim()
          }))
        const log = {
          id: uid(),
          vehicle_id: fields.vehicle_id,
          date: fields.date || nowIso(),
          odometer_at_service: Number(fields.odometer_at_service || 0),
          entries,
          diagnostic: fields.diagnostic || '',
          parts_used: (fields.parts_used || [])
            .filter((p) => p && p.name)
            .map((p) => ({ name: p.name, qty: Number(p.qty || 1), unit_cost: Number(p.unit_cost || 0) })),
          labor_minutes: Number(fields.labor_minutes || 0),
          technician: fields.technician || '',
          next_due_km: fields.next_due_km ? Number(fields.next_due_km) : null,
          next_due_date: fields.next_due_date || null
        }

        const vehicle = state.vehicles.find((v) => v.id === log.vehicle_id)
        const vehiclePatch = {
          odometer_km: Math.max(Number(vehicle?.odometer_km || 0), log.odometer_at_service)
        }
        if (statusPatch) vehiclePatch.status = statusPatch

        const ticketPatch = fields.resolve_ticket_id ? { resolved: true, resolved_at: nowIso() } : null

        dispatch({ type: 'addLog', log, vehiclePatch })
        if (ticketPatch) dispatch({ type: 'updateTicket', id: fields.resolve_ticket_id, patch: ticketPatch })
        return log
      },

      /** Ajoute un signalement rapide. */
      addIssueTicket(input) {
        const ticket = {
          id: uid(),
          vehicle_id: input.vehicle_id,
          date: input.date || nowIso(),
          reporter: input.reporter || '',
          severity: input.severity,
          note: input.note || '',
          resolved: false,
          resolved_at: null
        }
        dispatch({ type: 'addTicket', ticket })
        return ticket
      },

      updateVehicle(id, patch) {
        dispatch({ type: 'updateVehicle', id, patch })
      },

      /** Crée un véhicule (gestion du parc). L'identifiant doit être unique. */
      addVehicle(input) {
        const vehicle = {
          id: String(input.id || '').trim(),
          name: (input.name || '').trim(),
          plate: (input.plate || '').trim(),
          brand_model: (input.brand_model || '').trim(),
          serial_number: (input.serial_number || '').trim(),
          motor_type: (input.motor_type || '').trim(),
          battery_serial: (input.battery_serial || '').trim(),
          odometer_km: Math.max(0, Number(input.odometer_km || 0)),
          status: input.status || 'operationnel',
          assigned_to: (input.assigned_to || '').trim(),
          site: (input.site || '').trim(),
          tags: Array.isArray(input.tags) ? input.tags.map((t) => String(t).trim()).filter(Boolean) : [],
          created_at: nowIso(),
          retired: false,
          retired_at: null
        }
        dispatch({ type: 'addVehicle', vehicle })
        return vehicle
      },

      /** Réforme (archive) ou réactive un véhicule. L'historique est conservé. */
      setVehicleRetired(id, retired) {
        dispatch({
          type: 'updateVehicle',
          id,
          patch: { retired, retired_at: retired ? nowIso() : null }
        })
      },

      /** Suppression définitive : le véhicule et tout son historique sont retirés. */
      deleteVehicle(id) {
        dispatch({ type: 'deleteVehicle', id })
      },

      toggleTicketResolved(id, resolved) {
        dispatch({
          type: 'updateTicket',
          id,
          patch: { resolved, resolved_at: resolved ? nowIso() : null }
        })
      },

      deleteLog(id) {
        dispatch({ type: 'deleteLog', id })
      },

      deleteTicket(id) {
        dispatch({ type: 'deleteTicket', id })
      },

      /** Enregistre un filtre d'affichage personnalisé (chip persisté sur le dashboard). */
      addSavedFilter(filter) {
        const saved = { id: uid(), ...filter }
        dispatch({ type: 'addFilter', filter: saved })
        return saved
      },

      deleteSavedFilter(id) {
        dispatch({ type: 'deleteFilter', id })
      },

      /** Retire une étiquette de tous les véhicules du parc. */
      removeTag(tag) {
        dispatch({ type: 'removeTag', tag })
      },

      /** Ajoute un lieu d'affectation à la liste gérée (multi-site). */
      addSite(name) {
        const value = String(name || '').trim()
        if (!value) return
        dispatch({ type: 'addSite', name: value })
      },

      /** Renomme un site et met à jour les véhicules qui l'utilisent. */
      renameSite(from, to) {
        const next = String(to || '').trim()
        if (!next || from === next) return
        dispatch({ type: 'renameSite', from, to: next })
      },

      /** Retire un site de la liste et l'efface des véhicules qui l'utilisent. */
      removeSite(name) {
        dispatch({ type: 'removeSite', name })
      },

      resetToDemo() {
        dispatch({ type: 'reset' })
      },

      importState(next) {
        dispatch({ type: 'replace', state: next })
      }
    }),
    [state.vehicles]
  )

  const value = useMemo(() => ({ state, ...api }), [state, api])

  return <FleetContext.Provider value={value}>{children}</FleetContext.Provider>
}

export function useFleet() {
  const ctx = useContext(FleetContext)
  if (!ctx) throw new Error('useFleet doit être utilisé dans un <FleetProvider>.')
  return ctx
}
