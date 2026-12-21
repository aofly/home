// Keep the authored sky and real links usable without Canvas or animation.
function createAtlas() {
  const root = document.documentElement
  const map = document.querySelector('.orrery')
  const planet = map.querySelector('.planet')
  const sky = document.querySelector('#stars').getContext('2d')
  const paths = document.querySelector('#orbits').getContext('2d')
  if (!sky || !paths || !window.DOMMatrix || !window.Path2D?.prototype.addPath) return
  const moons = [...map.querySelectorAll('li')]
  const tracks = []
  let width, height, night
  let active = -1
  let frame, previous = 0, elapsed = 0
  let x = 0, y = 0, targetX = 0, targetY = 0

  function resize(ctx) {
    const canvas = ctx.canvas
    const w = canvas.clientWidth, h = canvas.clientHeight
    const ratio = Math.min(devicePixelRatio, 2, 2600 / Math.max(w, h))
    const changed = canvas.width !== Math.floor(w * ratio) || canvas.height !== Math.floor(h * ratio)
    if (changed) {
      canvas.width = w * ratio
      canvas.height = h * ratio
    }
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
    return changed
  }

  function drawSky() {
    const dark = root.classList.contains('night')
    if (!resize(sky) && night === dark) return
    night = dark
    const w = sky.canvas.clientWidth
    const h = sky.canvas.clientHeight
    sky.clearRect(0, 0, w, h)
    let seed = 217
    const random = () => (seed = seed * 16807 % 2147483647) / 2147483647
    for (let i = 0; i < w * h / 520; i++) {
      const u = random(), v = random()
      const r = .28 + Math.pow(random(), 7) * 1.08
      sky.fillStyle = night || i % 4 ? '#fff' : '#4574a2'
      sky.globalAlpha = .16 + random() * .66
      sky.beginPath()
      sky.arc(w * u, h * v, r, 0, Math.PI * 2)
      sky.fill()
      if (i % 239 === 0) {
        sky.globalAlpha = .55
        sky.fillRect(w * u - 4, h * v - .4, 8, .8)
        sky.fillRect(w * u - .4, h * v - 4, .8, 8)
        const halo = sky.createRadialGradient(w * u, h * v, 0, w * u, h * v, 9)
        halo.addColorStop(0, i % 3 ? '#87c3ffd0' : '#ffcb86d0')
        halo.addColorStop(.35, '#cfe2ff30')
        halo.addColorStop(1, '#ffffff00')
        sky.fillStyle = halo
        sky.fillRect(w * u - 9, h * v - 9, 18, 18)
      }
    }
  }

  function light(parent, name) {
    const dot = document.createElement('span')
    dot.className = name
    dot.setAttribute('aria-hidden', 'true')
    parent.append(dot)
    return dot
  }
  for (let i = 0; i < 18; i++) {
    const star = light(sky.canvas.parentElement, 'glint')
    star.style.cssText = `left:${(14+i*61.8)%100}%;top:${(22+i*29.2)%100}%;animation-delay:-${i*.7}s`
  }
  const lights = moons.map(() => light(map, 'spark'))

  // Derive a projected orbit through each satellite from its actual CSS position.
  function layoutTracks() {
    width = map.clientWidth
    height = map.clientHeight
    const compact = getComputedStyle(map).position === 'relative'
    const angle = compact ? -.16 : -.315
    const c = Math.cos(angle), s = Math.sin(angle)
    const tilt = compact ? .93 : .67
    const track = new DOMMatrix([width * c, height * s, -width * s * tilt, height * c * tilt, 0, 0])
    tracks.length = 0
    for (const moon of moons) {
      const u = moon.offsetLeft / width - .5
      const v = moon.offsetTop / height - .49
      const a = c * u + s * v, b = (c * v - s * u) / tilt
      const radius = Math.hypot(a, b)
      const circle = new Path2D()
      circle.arc(0, 0, radius, 0, 2 * Math.PI)
      const path = new Path2D()
      path.addPath(circle, track)
      tracks.push({ path, track, radius, origin: Math.atan2(b, a) })
    }
    resize(paths)
    paths.translate(paths.canvas.clientWidth / 2, paths.canvas.clientHeight / 2 - height * .01)
  }

  function drawTracks() {
    paths.clearRect(-width, -height, 2 * width, 2 * height)
    tracks.forEach(({ path }, i) => {
      const selected = active === i
      lights[i].style.opacity = selected ? 1 : .68
      paths.strokeStyle = night ? '#accff8' : '#385f87'
      paths.globalAlpha = selected ? .85 : (active >= 0 ? .09 : .24)
      paths.lineWidth = selected ? 1.2 : .75
      paths.setLineDash(i % 3 === 0 && !selected ? [2, 5] : [])
      paths.stroke(path)
    })
  }

  // Only composite small lights and one image in the animation loop.
  function paint() {
    const drift = Math.sin(elapsed * .6)
    planet.style.transform = `translate(${x * 12}px,${y * 10 + drift * 4}px)`
    tracks.forEach(({ track, radius, origin }, i) => {
      const selected = active === i
      const phase = selected ? origin - 1.5 + elapsed % 1.5 : i * 2.4 + elapsed * (.053 + i * .009)
      const u = radius * Math.cos(phase), v = radius * Math.sin(phase)
      const left = width * .5 + track.a * u + track.c * v
      const top = height * .49 + track.b * u + track.d * v
      const angle = Math.atan2(track.d * u - track.b * v, track.c * u - track.a * v)
      const style = lights[i].style
      style.transform = `translate(${left - 2}px,${top - 2}px) rotate(${angle}rad) scale(${selected ? 1 : .64})`
    })
  }

  function animate(now) {
    elapsed += Math.min((now - previous) / 1000, .05)
    previous = now
    x += (targetX - x) * .06
    y += (targetY - y) * .06
    paint()
    frame = requestAnimationFrame(animate)
  }

  function refresh() {
    cancelAnimationFrame(frame)
    if (document.hidden) return
    drawSky()
    active = -1
    if (root.classList.contains('index')) return
    layoutTracks()
    drawTracks()
    paint()
    if (!root.classList.contains('paused')) frame = requestAnimationFrame(animate)
  }

  function highlight(event) {
    if (!width || root.classList.contains('index')) return
    active = event.type === 'pointerenter' || event.type === 'focusin' ? moons.indexOf(event.currentTarget) : -1
    drawTracks()
    paint()
  }
  for (const item of moons) {
    for (const type of ['pointerenter','pointerleave','focusin','focusout']) {
      item.addEventListener(type, highlight)
    }
  }
  document.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return
    targetX = e.clientX / innerWidth - .5
    targetY = e.clientY / innerHeight - .5
  })
  document.addEventListener('visibilitychange', refresh)
  new MutationObserver(refresh).observe(root, { attributes: true, attributeFilter: ['class'] })
  if (window.ResizeObserver) {
    const observer = new ResizeObserver(refresh)
    observer.observe(map)
    observer.observe(sky.canvas.parentElement)
  } else {
    window.addEventListener('resize', refresh)
    refresh()
  }
}
createAtlas()
