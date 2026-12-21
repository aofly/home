import { sculpture } from './sculptures.js'

const { sin, cos, PI } = Math
const clamp = (n) => Math.min(1, Math.max(0, n))
const smooth = (n) => n * n * (3 - 2 * n)
const palettes = {
  server: ['#009aff', '#1248eb', '#012797'],
  chart: ['#018d69', '#18bf7d'],
  neural: ['#7322d9'],
  privacy: ['#0757ed', '#fa5944', '#009ed9', '#902cef'],
  page: ['#073dd7', '#6485be'],
  world: ['#0085cf', '#00ba97'],
  book: ['#ed1f23', '#ff5a22'],
}

// The projection spans 1000 × 666 units over the bird. Overscan lets the
// slipstream dissipate outside the illustration without clipping the tails.
export function flight(art, control) {
  const canvas = art.querySelector('canvas')
  const ctx = canvas.getContext('2d')
  if (!ctx) {
    control.hidden = true
    return
  }

  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  let paused = reduce.matches
  let visible = true
  let last = 0,
    clock = 0,
    frame = 0
  let active,
    amount = 0
  const pointer = { x: 0, y: 0, goalX: 0, goalY: 0 }
  const stars = Array.from({ length: 156 }, (_, i) => ({
    phase: (i * 0.618034) % 1,
    radius: 0.5 + Math.random() ** 3 * 2.8,
    offset: (Math.random() - 0.5) * 340,
  }))

  function stream(night) {
    const lift = pointer.y * 56,
      drag = pointer.x * 36
    const ink = ctx.createLinearGradient(-240, 620, 750, 330)
    ink.addColorStop(0, '#ffffff00')
    ink.addColorStop(0.5, night ? '#95cfff88' : '#ffffffef')
    ink.addColorStop(1, '#93ceff00')
    ctx.strokeStyle = ink
    for (let i = 0; i < 9; i++) {
      const swell = lift + sin(0.55 * clock + i) * 20
      ctx.globalAlpha = i === 2 ? 0.9 : 0.32
      ctx.lineWidth = i === 2 ? 2 : 0.9
      ctx.beginPath()
      ctx.moveTo(-300, 602 + i * 18)
      ctx.bezierCurveTo(80 + drag, 727 - i * 18 + swell, 125, 473 - i * 14 + swell, 690, 354 + i * 8)
      ctx.stroke()
    }
    for (const { phase, radius, offset } of stars) {
      const t = (phase + clock * 0.036) % 1
      const x = 1050 - 1320 * t + drag
      const y = 215 + 492 * t + offset + lift + 20 * sin(t * 9 + offset)
      ctx.globalAlpha = sin(t * PI) * (0.65 + 0.35 * cos(clock * 1.4 + offset))
      ctx.fillStyle = radius > 2 || night ? '#fff' : '#4c9dff'
      ctx.beginPath()
      ctx.arc(x, y, radius, 0, 2 * PI)
      ctx.fill()
    }
  }

  // A small flock follows the pointer at different depths. Each pair of
  // wings hinges about the same longitudinal axis, in opposite directions.
  const positions = [
    [32, 402, 0.65],
    [206, 310, 0.93],
    [75, 166, 0.35],
    [330, 490, 0.49],
    [873, 602, 0.47],
    [1010, 456, 0.69],
    [755, 92, 0.38],
  ]
  function flock(night) {
    positions.forEach(([x, y, scale], i) => {
      const t = clock * 0.54 + i * 15
      ctx.save()
      ctx.translate(
        x + scale * (pointer.x * 60 + sin(t) * 24),
        y + scale * (pointer.y * 54 + cos(t) * 19),
      )
      ctx.rotate(-0.45 + sin(t) * 0.14)
      ctx.scale(scale, scale)
      ctx.globalAlpha = 0.85
      const a = 0.75 + 0.52 * sin(t * 3)
      for (const side of [1, -1]) {
        const z = side * cos(a)
        const tip = -38 * sin(a) + 27 * z
        const tint = ctx.createLinearGradient(-18, tip, 0, 6)
        tint.addColorStop(0, '#ffffff')
        tint.addColorStop(0.6, side > 0 ? '#85f6ff' : '#57aeff')
        tint.addColorStop(1, night ? '#448dff' : '#0954fc')
        ctx.fillStyle = tint
        ctx.beginPath()
        ctx.moveTo(21, 0)
        ctx.lineTo(-22 + 22 * z, tip)
        ctx.lineTo(-7, 2)
        ctx.lineTo(-36, 7)
        ctx.fill()
      }
      ctx.restore()
    })
  }

  function model(night) {
    const { name, points } = active
    const colors = palettes[name]
    const yaw = (['page', 'neural', 'chart'].includes(name) ? -0.17 : 0.46) + sin(clock * 0.65) * 0.22
    const pitch =
      (name === 'book' ? 0.57 : ['page', 'neural'].includes(name) ? 0.05 : 0.31) +
      0.05 * cos(clock * 0.67)
    const sy = sin(yaw),
      cy = cos(yaw),
      sx = sin(pitch),
      cx = cos(pitch)
    ctx.globalCompositeOperation = night ? 'lighter' : 'source-over'
    for (const { x, y, z, color, delay } of points) {
      const t = smooth(clamp((amount - delay) / 0.7))
      if (!t) continue
      const depth = z * cy - x * sy
      const back = y * sx + depth * cx
      const zoom = 210 / (1 + back * 0.12)
      const radius = 2.5 - back * 0.82
      const dx = 510 + (x * cy + z * sy) * zoom + (1 - t) * (delay - 0.15) * 5400
      const dy = 265 + (y * cx - depth * sx) * zoom + (1 - t) * sin(delay * 50) * 260
      ctx.globalAlpha = clamp(t * (0.61 - 0.27 * back))
      ctx.fillStyle = colors[color]
      ctx.fillRect(dx - radius, dy - radius, radius * 2, radius * 2)
    }
    ctx.globalCompositeOperation = 'source-over'
  }

  // Moving highlights track the three long folds of the glass.
  const edges = [
    [321, 6, 752, 376],
    [587, 403, 805, 366],
    [656, 282, 954, 92],
  ]
  function glints() {
    edges.forEach(([x, y, endX, endY], i) => {
      const t = (clock * 0.14 + i * 0.39 + 0.1 * pointer.x + 0.18) % 1
      const r = 34 * sin(t * PI) ** 4
      if (r < 1) return
      ctx.save()
      ctx.translate(x + t * (endX - x), y + t * (endY - y))
      ctx.rotate(0.24)
      const halo = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 1.7)
      halo.addColorStop(0, 'white')
      halo.addColorStop(0.28, '#ffffff77')
      halo.addColorStop(1, '#ffffff00')
      ctx.fillStyle = halo
      ctx.fillRect(-2 * r, -2 * r, 4 * r, 4 * r)
      ctx.fillStyle = '#fff'
      ctx.beginPath()
      for (let j = 0; j < 8; j++) {
        const radius = j % 2 ? r * 0.08 : r
        ctx.lineTo(radius * cos((j * PI) / 4), radius * sin((j * PI) / 4))
      }
      ctx.fill()
      ctx.restore()
    })
  }

  function draw() {
    const night = document.documentElement.classList.contains('night')
    ctx.clearRect(-351, -121, 1512, 902)
    stream(night)
    ctx.globalAlpha = 1
    flock(night)
    if (active) model(night)
    else glints()
    ctx.globalAlpha = 1
  }

  function animate(now) {
    frame = 0
    const dt = Math.min(0.05, (now - last) / 1000)
    if (dt >= 0.03) {
      last = now
      clock += dt
      pointer.x += (pointer.goalX - pointer.x) * dt * 4
      pointer.y += (pointer.goalY - pointer.y) * dt * 4
      if (active) amount = clamp(amount + dt * (active.leaving ? -2.8 : 1.85))
      if (active?.leaving && !amount) active = null
      draw()
    }
    schedule()
  }
  function schedule() {
    if (visible && !paused && !document.hidden) {
      if (!frame) frame = requestAnimationFrame(animate)
    } else {
      cancelAnimationFrame(frame)
      frame = 0
    }
  }
  function resize() {
    const width = Math.min(1920, Math.round(canvas.clientWidth * devicePixelRatio))
    canvas.width = width
    canvas.height = Math.round((width * 900) / 1510)
    const scale = width / 1510
    ctx.setTransform(scale, 0, 0, scale, 350 * scale, 120 * scale)
    draw()
  }
  function setPaused(value) {
    paused = value
    if (paused && active) {
      if (active.leaving) active = null
      amount = 1
      draw()
    }
    control.classList.toggle('paused', paused)
    control.title = paused ? '播放动画' : '暂停动画'
    control.setAttribute('aria-label', control.title)
    schedule()
  }
  control.onclick = () => setPaused(!paused)
  reduce.addEventListener('change', () => setPaused(reduce.matches))
  document.addEventListener(
    'pointermove',
    (event) => {
      pointer.goalX = (event.clientX / innerWidth) * 2 - 1
      pointer.goalY = (event.clientY / innerHeight) * 2 - 1
    },
    { passive: true },
  )
  document.addEventListener('visibilitychange', schedule)
  new ResizeObserver(resize).observe(art)
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    schedule()
  }).observe(art)
  new MutationObserver(draw).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['class'],
  })
  setPaused(paused)

  const models = new Map()
  return (name) => {
    if (name && palettes[name]) {
      amount = paused ? 1 : active ? 0.35 : 0
      if (!models.has(name)) models.set(name, sculpture(name))
      active = { name, points: models.get(name) }
    } else if (active) {
      active.leaving = true
      if (paused) active = null
    }
    draw()
  }
}
