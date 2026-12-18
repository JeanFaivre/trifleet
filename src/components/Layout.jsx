import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import BottomNav from './BottomNav'
import Sidebar from './Sidebar'
import VehiclePickerSheet from './VehiclePickerSheet'
import MaintenanceForm from './MaintenanceForm'
import { useFleet } from '../context/FleetContext'
import { activeVehicles } from '../lib/selectors'

/**
 * Coquille de l'app :
 * — PC : navigation latérale (sidebar) + contenu large pour l'usage analytique.
 * — Mobile : navigation basse + flux « log rapide » via le bouton central.
 */
export default function Layout() {
  const { state } = useFleet()
  const [pickerOpen, setPickerOpen] = useState(false)
  const [targetId, setTargetId] = useState(null)

  const target = state.vehicles.find((v) => v.id === targetId) || null
  const openQuickAdd = () => setPickerOpen(true)

  return (
    <div className="min-h-full">
      <Sidebar onQuickAdd={openQuickAdd} />

      <main className="lg:pl-64">
        <div className="mx-auto w-full max-w-2xl pb-32 lg:max-w-6xl lg:py-6 lg:pb-10">
          <Outlet />
        </div>
      </main>

      <BottomNav onQuickAdd={openQuickAdd} />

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
