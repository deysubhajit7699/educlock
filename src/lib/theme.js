import { useEffect, useState } from 'react'
import { Capacitor, SystemBars, SystemBarsStyle } from '@capacitor/core'
import { useStickyState } from './hooks.js'

export const THEME_LABEL = { auto: 'Automatic', light: 'Light', dark: 'Dark' }
const BG = { light: '#f5f6f8', dark: '#0a0d14' }

/** 'auto' follows the phone; 'light' and 'dark' pin it. */
export function useTheme() {
  const [choice, setChoice] = useStickyState('educlock-theme', 'auto')
  const [systemDark, setSystemDark] = useState(() => matchMedia('(prefers-color-scheme: dark)').matches)

  useEffect(() => {
    const query = matchMedia('(prefers-color-scheme: dark)')
    const onChange = () => setSystemDark(query.matches)
    query.addEventListener('change', onChange)
    return () => query.removeEventListener('change', onChange)
  }, [])

  const theme = choice === 'auto' ? (systemDark ? 'dark' : 'light') : choice

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', BG[theme])
    if (Capacitor.isNativePlatform()) {
      SystemBars.setStyle({ style: theme === 'dark' ? SystemBarsStyle.Dark : SystemBarsStyle.Light })
    }
  }, [theme])

  return [choice, setChoice]
}
