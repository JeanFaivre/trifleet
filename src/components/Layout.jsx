import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import BottomNav from './BottomNav'
import VehiclePickerSheet from './VehiclePickerSheet'
import MaintenanceForm from './MaintenanceForm'
import { useFleet } from '../context/FleetContext'
import { activeVehicles } from '../lib/selectors'

/**
 * Coquille de l'app : contenu scrollable + navigation basse + flux « log rapide »
 * accessible depuis n'importe quel écran via le bouton central.
 */
export default function Layout() {
  const { state } = useFleet()
  const [pickerOpen, setPickerOpen] = useState(false)
  const [targetId, setTargetId] = useState(null)

  const target = state.vehicles.find((v) => v.id === targetId) || null

  return (
    <div className="min-h-full">
      <main className="mx-auto w-full max-w-2xl pb-32">
        <Outlet />
      </main>

      <BottomNav onQuickAdd={() => setPickerOpen(true)} />

      <VehiclePickerSheet
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        vehicles={activeVehicles(state)}
        onPick={(id) => {
          setPickerOpen(false)
          setTargetId(id)
        }}
      />

      <MaintenanceForm open={Boolean(target)} vehicle={target} onClose={() => setTargetId(null)} />
    </div>
  )
}
