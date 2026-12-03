export type CapabilityTier = 'high' | 'medium' | 'low'

export function getDeviceTier(): CapabilityTier {
  if (typeof window === 'undefined') return 'high'

  const isMobile = window.innerWidth < 768
  const hasWebGL = (() => {
    try {
      const canvas = document.createElement('canvas')
      return !!(canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))
    } catch { return false }
  })()
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  if (prefersReduced) return 'low'
  if (isMobile && !hasWebGL) return 'low'
  if (isMobile) return 'medium'
  return 'high'
}
