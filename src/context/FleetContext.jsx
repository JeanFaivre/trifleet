// Contexte flotte : source de vérité unique (véhicules, interventions, tickets)
// + persistance automatique dans localStorage à chaque mutation.
import { createContext, useContext, useEffect, useMemo, useReducer } from 'react'
import { initialState, saveState, buildSeedState, normalizeState } from '../lib/storage'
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
        const log = {
          id: uid(),
          vehicle_id: fields.vehicle_id,
          date: fields.date || nowIso(),
          odometer_at_service: Number(fields.odometer_at_service || 0),
          type: fields.type,
          category: fields.category,
          description: fields.description || '',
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
