import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { FleetProvider } from './context/FleetContext'
import { ThemeProvider } from './context/ThemeContext'
import Layout from './components/Layout'
import Dashboard from './pages/Dashboard'
import VehicleDetail from './pages/VehicleDetail'
import Settings from './pages/Settings'
import Admin from './pages/Admin'

// BASE_URL vaut '/' en local et '/<depot>/' sur GitHub Pages : le routeur suit le chemin de base.
export default function App() {
  return (
    <ThemeProvider>
      <FleetProvider>
        <BrowserRouter basename={import.meta.env.BASE_URL}>
          <Routes>
            <Route element={<Layout />}>
              <Route path="/" element={<Dashboard />} />
              <Route path="/vehicle/:id" element={<VehicleDetail />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="/admin" element={<Admin />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </FleetProvider>
    </ThemeProvider>
  )
}
