import { useTheme } from '../../../context/ThemeContext'

function readToken(name) {
  if (typeof document === 'undefined') return ''
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim()
}

function buildNivoTheme(themeKey) {
  void themeKey
  const text = readToken('--color-text')
  const textMuted = readToken('--color-text-muted')
  const border = readToken('--color-border')
  const surface = readToken('--color-surface')
  const accent = readToken('--color-accent')

  const theme = {
    background: 'transparent',
    text: {
      fontSize: 12,
      fill: textMuted,
      fontFamily: readToken('--font-body') || 'DM Sans, sans-serif',
    },
    axis: {
      domain: {
        line: { stroke: border, strokeWidth: 1 },
      },
      ticks: {
        line: { stroke: border, strokeWidth: 1 },
        text: { fill: textMuted, fontSize: 11 },
      },
      legend: {
        text: { fill: text, fontSize: 12, fontWeight: 500 },
      },
    },
    grid: {
      line: { stroke: border, strokeWidth: 0.5, strokeOpacity: 0.45 },
    },
    tooltip: {
      container: {
        background: surface,
        color: text,
        fontSize: 12,
        borderRadius: '8px',
        boxShadow: readToken('--shadow-md') || '0 4px 16px rgba(0,0,0,0.16)',
        border: `1px solid ${border}`,
        padding: '8px 12px',
      },
    },
    crosshair: {
      line: { stroke: accent, strokeWidth: 1, strokeOpacity: 0.55 },
    },
  }

  const chartColors = [
    accent,
    readToken('--color-purple-400'),
    readToken('--color-success'),
    readToken('--color-warning'),
    readToken('--color-coral-400'),
    readToken('--color-purple-200'),
  ].filter(Boolean)

  const calendarColors = [
    readToken('--color-accent-subtle'),
    readToken('--color-accent-muted'),
    accent,
    readToken('--color-success'),
  ].filter(Boolean)

  return {
    theme,
    chartColors,
    calendarColors,
    accent,
    surface,
    border,
    textMuted,
  }
}

export function useNivoTheme() {
  const { theme } = useTheme()
  return buildNivoTheme(theme)
}

export function prefersReducedMotion() {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}
