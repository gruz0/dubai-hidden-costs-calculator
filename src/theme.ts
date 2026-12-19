import { useEffect, useState } from 'react'

export type Theme = 'system' | 'light' | 'dark'

// Keep in sync with the inline script in index.html, which applies the theme before first paint
const STORAGE_KEY = 'dubai-hidden-costs-calculator:theme'
const systemDark = '(prefers-color-scheme: dark)'

function readStoredTheme(): Theme {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored === 'light' || stored === 'dark') return stored
  } catch {
    // Storage is unavailable; follow the system
  }
  return 'system'
}

function resolveTheme(theme: Theme): 'light' | 'dark' {
  if (theme !== 'system') return theme
  return window.matchMedia(systemDark).matches ? 'dark' : 'light'
}

export function useTheme() {
  const [theme, setThemeState] = useState<Theme>(readStoredTheme)
  const [resolvedTheme, setResolvedTheme] = useState(() => resolveTheme(theme))

  useEffect(() => {
    function apply() {
      const resolved = resolveTheme(theme)
      // Without this, every color transition fires at once and the switch smears
      const freeze = document.createElement('style')
      freeze.textContent = '*, *::before, *::after { transition: none !important; }'
      document.head.appendChild(freeze)
      document.documentElement.classList.toggle('dark', resolved === 'dark')
      window.getComputedStyle(document.body).getPropertyValue('color') // apply the new colors now
      requestAnimationFrame(() => freeze.remove())
      setResolvedTheme(resolved)
    }

    apply()
    if (theme !== 'system') return

    const media = window.matchMedia(systemDark)
    media.addEventListener('change', apply)
    return () => media.removeEventListener('change', apply)
  }, [theme])

  function setTheme(next: Theme) {
    try {
      if (next === 'system') localStorage.removeItem(STORAGE_KEY)
      else localStorage.setItem(STORAGE_KEY, next)
    } catch {
      // The choice lasts for this visit only
    }
    setThemeState(next)
  }

  return { theme, resolvedTheme, setTheme }
}
