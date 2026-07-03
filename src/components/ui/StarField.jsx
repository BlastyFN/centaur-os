import { useRef, useEffect } from 'react'
import { useTheme } from '../../context/ThemeContext'

// Fallback: rgb de --color-purple-600 (#534AB7)
const FALLBACK_COLOR = [83, 74, 183]

// Resuelve el token --star-color a [r, g, b] leyendo el color computado.
function resolveStarColor(host) {
  if (!host) return FALLBACK_COLOR
  const probe = document.createElement('span')
  probe.style.color = 'var(--star-color)'
  probe.style.display = 'none'
  host.appendChild(probe)
  const computed = getComputedStyle(probe).color
  host.removeChild(probe)
  const parts = computed.match(/\d+(\.\d+)?/g)
  if (!parts || parts.length < 3) return FALLBACK_COLOR
  return [Number(parts[0]), Number(parts[1]), Number(parts[2])]
}

function makeStar(w, h) {
  // 3 capas: 0=fondo (lento), 1=medio, 2=primer plano (brillante/rápido)
  const roll  = Math.random()
  const layer = roll < 0.55 ? 0 : roll < 0.82 ? 1 : 2

  // Radios aumentados para garantizar visibilidad
  const rByLayer   = [[0.7, 1.1], [1.1, 1.6], [1.6, 2.4]]
  const spdByLayer = [0.18, 0.40, 0.75]

  const [rMin, rMax] = rByLayer[layer]
  const r     = rMin + Math.random() * (rMax - rMin)
  const angle = Math.random() * Math.PI * 2
  const spd   = spdByLayer[layer] * (0.7 + Math.random() * 0.6)

  return {
    x:           Math.random() * w,
    y:           Math.random() * h,
    vx:          Math.cos(angle) * spd * 0.04,
    vy:          Math.sin(angle) * spd * 0.04,
    r,
    baseOpacity: 0.30 + Math.random() * 0.50,
    phase:       Math.random() * Math.PI * 2,
    phaseSpeed:  0.006 + Math.random() * 0.014,
    layer,
    sparkle:     layer === 2 && Math.random() < 0.45,
  }
}

function pickConstellationPairs(stars) {
  const bright = stars.filter(s => s.layer === 2)
  const pairs  = []
  for (let i = 0; i < bright.length; i++) {
    for (let j = i + 1; j < bright.length; j++) {
      pairs.push({ a: bright[i], b: bright[j] })
    }
  }
  pairs.sort((p, q) => {
    const da = Math.hypot(p.a.x - p.b.x, p.a.y - p.b.y)
    const db = Math.hypot(q.a.x - q.b.x, q.a.y - q.b.y)
    return da - db
  })
  return pairs.slice(0, 5)
}

/**
 * StarField — campo estelar animado en Canvas.
 *
 * Props:
 *   count  {number}  — cantidad de estrellas (default 65)
 *   speed  {number}  — multiplicador de velocidad; 0 = pausado (default 1)
 */
function StarField({ count = 65, speed = 1 }) {
  const { theme } = useTheme()
  const canvasRef = useRef(null)
  const starsRef  = useRef([])
  const pairsRef  = useRef([])
  const animRef   = useRef(null)
  const speedRef  = useRef(speed)
  const colorRef  = useRef(FALLBACK_COLOR)

  // Actualizar velocidad sin re-montar
  useEffect(() => {
    speedRef.current = speed
  }, [speed])

  // Re-resolver el color de las estrellas cuando cambia el tema
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    colorRef.current = resolveStarColor(canvas.parentElement)
  }, [theme])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    colorRef.current = resolveStarColor(canvas.parentElement)

    const init = () => {
      const parent = canvas.parentElement
      if (!parent) return

      const rect   = parent.getBoundingClientRect()
      const dpr    = window.devicePixelRatio || 1
      const cssW   = rect.width  || parent.offsetWidth
      const cssH   = rect.height || parent.offsetHeight

      // Buffer real ajustado a DPR para nitidez en pantallas HiDPI
      canvas.width  = cssW * dpr
      canvas.height = cssH * dpr
      ctx.scale(dpr, dpr)

      starsRef.current = Array.from({ length: count }, () => makeStar(cssW, cssH))
      pairsRef.current = pickConstellationPairs(starsRef.current)
    }

    init()

    const ro = new ResizeObserver(() => {
      ctx.resetTransform()
      init()
    })
    ro.observe(canvas.parentElement)

    const draw = () => {
      const dpr   = window.devicePixelRatio || 1
      const cssW  = canvas.width  / dpr
      const cssH  = canvas.height / dpr
      const spd   = prefersReduced ? 0 : speedRef.current
      const [r, g, b] = colorRef.current

      ctx.clearRect(0, 0, cssW, cssH)

      for (const star of starsRef.current) {
        // Twinkle (estatico si se pide movimiento reducido)
        if (!prefersReduced) star.phase += star.phaseSpeed
        const twinkle = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(star.phase))
        const alpha   = star.baseOpacity * twinkle

        // Movimiento + wrap
        star.x += star.vx * spd
        star.y += star.vy * spd
        if (star.x < -2)       star.x = cssW + 2
        if (star.x > cssW + 2) star.x = -2
        if (star.y < -2)       star.y = cssH + 2
        if (star.y > cssH + 2) star.y = -2

        // Punto
        ctx.beginPath()
        ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(${r},${g},${b},${alpha})`
        ctx.fill()

        // Chispa para estrellas brillantes (4 puntas + diagonales cortas = 8)
        if (star.sparkle) {
          const arm  = star.r * 2.8
          const diag = arm * 0.55
          ctx.strokeStyle = `rgba(${r},${g},${b},${alpha * 0.75})`

          ctx.lineWidth = 0.8
          ctx.beginPath()
          ctx.moveTo(star.x - arm, star.y)
          ctx.lineTo(star.x + arm, star.y)
          ctx.moveTo(star.x, star.y - arm)
          ctx.lineTo(star.x, star.y + arm)
          ctx.stroke()

          ctx.lineWidth = 0.45
          ctx.beginPath()
          ctx.moveTo(star.x - diag, star.y - diag)
          ctx.lineTo(star.x + diag, star.y + diag)
          ctx.moveTo(star.x + diag, star.y - diag)
          ctx.lineTo(star.x - diag, star.y + diag)
          ctx.stroke()
        }
      }

      // Líneas de constelación (solo si las estrellas están cerca)
      for (const { a, b } of pairsRef.current) {
        const dist = Math.hypot(a.x - b.x, a.y - b.y)
        if (dist > 300) continue
        const lineAlpha = 0.13 * (1 - dist / 300)
        ctx.strokeStyle = `rgba(${r},${g},${b},${lineAlpha})`
        ctx.lineWidth   = 0.4
        ctx.beginPath()
        ctx.moveTo(a.x, a.y)
        ctx.lineTo(b.x, b.y)
        ctx.stroke()
      }

      // Con movimiento reducido dibujamos un solo frame estatico.
      if (!prefersReduced) {
        animRef.current = requestAnimationFrame(draw)
      }
    }

    draw()

    return () => {
      cancelAnimationFrame(animRef.current)
      ro.disconnect()
    }
  }, [count])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position:      'absolute',
        inset:         0,
        width:         '100%',
        height:        '100%',
        pointerEvents: 'none',
        zIndex:        0,
      }}
    />
  )
}

export default StarField
