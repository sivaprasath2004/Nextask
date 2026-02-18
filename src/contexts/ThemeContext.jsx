import { createContext, useContext, useEffect, useState } from 'react'

const ThemeContext = createContext()

const themes = [
  { id: 'light', name: 'Light', bg: 'bg-white', primary: 'primary' },
  { id: 'dark', name: 'Dark', bg: 'bg-gray-900', primary: 'primary' },
  { id: 'lavender', name: 'Lavender', bg: 'bg-purple-50', primary: 'primary' },
  { id: 'slate', name: 'Slate', bg: 'bg-slate-900', primary: 'primary' },
]

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('nextask-theme') || 'light'
    }
    return 'light'
  })
  const [autoDark, setAutoDark] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('nextask-auto-dark') === 'true'
    }
    return false
  })

  useEffect(() => {
    document.documentElement.classList.remove('light', 'dark', 'theme-lavender', 'theme-slate')
    const isDark = autoDark
      ? window.matchMedia('(prefers-color-scheme: dark)').matches
      : ['dark', 'slate'].includes(theme)
    document.documentElement.classList.add(isDark ? 'dark' : 'light')
    if (theme === 'lavender') document.documentElement.classList.add('theme-lavender')
    if (theme === 'slate') document.documentElement.classList.add('theme-slate')
    localStorage.setItem('nextask-theme', theme)
    localStorage.setItem('nextask-auto-dark', autoDark)
  }, [theme, autoDark])

  useEffect(() => {
    if (!autoDark) return
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const fn = () => {
      document.documentElement.classList.toggle('dark', mq.matches)
      document.documentElement.classList.toggle('light', !mq.matches)
    }
    mq.addEventListener('change', fn)
    return () => mq.removeEventListener('change', fn)
  }, [autoDark])

  return (
    <ThemeContext.Provider value={{ theme, setTheme, autoDark, setAutoDark, themes }}>
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme() {
  const ctx = useContext(ThemeContext)
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider')
  return ctx
}
