import { useEffect, useState } from 'react'

function detectStandalone() {
  if (typeof window === 'undefined') return false
  const iosStandalone = window.navigator.standalone === true
  const displayStandalone =
    typeof window.matchMedia === 'function' && window.matchMedia('(display-mode: standalone)').matches
  return iosStandalone || displayStandalone
}

/**
 * Gère l'installation PWA :
 * - Android/Chrome : capture `beforeinstallprompt` pour déclencher le prompt natif.
 * - iOS/Safari : pas d'événement → on guide l'utilisateur (Partager → écran d'accueil).
 */
export function useInstallPrompt() {
  const [deferred, setDeferred] = useState(null)
  const [justInstalled, setJustInstalled] = useState(false)

  useEffect(() => {
    const onBeforeInstall = (e) => {
      e.preventDefault()
      setDeferred(e)
    }
    const onInstalled = () => {
      setDeferred(null)
      setJustInstalled(true)
    }
    window.addEventListener('beforeinstallprompt', onBeforeInstall)
    window.addEventListener('appinstalled', onInstalled)
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall)
      window.removeEventListener('appinstalled', onInstalled)
    }
  }, [])

  const isStandalone = detectStandalone()
  const isIos =
    typeof navigator !== 'undefined' && /iphone|ipad|ipod/i.test(navigator.userAgent || '')

  async function promptInstall() {
    if (!deferred) return 'unavailable'
    deferred.prompt()
    const choice = await deferred.userChoice
    setDeferred(null)
    return choice?.outcome || 'dismissed'
  }

  return {
    canInstall: Boolean(deferred),
    isStandalone,
    isIos,
    installed: isStandalone || justInstalled,
    promptInstall
  }
}
