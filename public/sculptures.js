// Parametric surfaces in model coordinates. Rows and columns describe the
// density of samples along each of the two local axes of a surface.
const tau = 2 * Math.PI
const { cos, sin } = Math

export function sculpture(name) {
  const points = []
  function surface(rows, cols, sample, color = 0) {
    for (let i = 0; i <= rows; i++) {
      for (let j = 0; j <= cols; j++) {
        const [x, y, z] = sample(i / rows, j / (cols || 1))
        points.push({ x, y, z, color, delay: Math.random() * 0.3 })
      }
    }
  }

  function box(x, y, z, w, h, d, color) {
    const [a, b, c] = [w, h, d].map((length) => Math.max(3, Math.round(length * 12)))
    const X = (t) => x + (t - 0.5) * w
    const Y = (t) => y + (t - 0.5) * h
    const Z = (t) => z + (t - 0.5) * d
    for (const side of [0, 1]) {
      surface(a, b, (u, v) => [X(u), Y(v), Z(side)], color)
      surface(a, c, (u, v) => [X(u), Y(side), Z(v)], color)
      surface(b, c, (u, v) => [X(side), Y(u), Z(v)], color)
    }
  }

  switch (name) {
    case 'server':
      for (const layer of [-1, 0, 1]) {
        box(0, layer * 0.52, 0, 1.55, 0.32, 1.4, 1 - layer)
      }
      break
    case 'chart':
      for (let i = 0; i < 5; i++) {
        const h = [0.44, 0.88, 0.63, 1.21, 1.82][i]
        box((i - 2) * 0.41, 0.82 - h / 2, 0, 0.27, h, 0.46, i % 2)
      }
      break
    case 'neural':
      // A trefoil with a moving circular cross-section.
      surface(220, 22, (u, v) => {
        const a = u * tau,
          b = v * tau
        const r = 0.62 + 0.305 * cos(3 * a) + 0.15 * cos(b)
        return [r * cos(2 * a), r * sin(2 * a), 0.45 * sin(3 * a) + 0.15 * sin(b)]
      })
      break
    case 'privacy':
      for (const i of [-1, 0, 1]) {
        for (const j of [-1, 0, 1]) {
          for (const k of [-1, 0, 1]) {
            box(i * 0.5, j * 0.5, k * 0.5, 0.37, 0.37, 0.37, (i + j + k + 3) % 4)
          }
        }
      }
      break
    case 'page':
      for (let i = 0; i < 6; i++) {
        const r = 1 - i * 0.016
        surface(
          132,
          0,
          (t) => {
            const u = t * 4,
              h = 0.83 * r,
              w = 0.73 * r
            if (u < 1) return [w * (2 * u - 1), -h, 0]
            if (u < 2) return [w, h * (2 * u - 3), 0]
            if (u < 3) return [w * (5 - 2 * u), h, 0]
            return [-w, h * (7 - 2 * u), 0]
          },
          1,
        )
      }
      for (const side of [-1, 1]) {
        surface(24, 6, (v, u) => [side * (0.35 + 0.16 * u), 0.4 - 0.8 * v, 0])
        surface(20, 10, (v, u) => [side * 0.43 * v, 0.22 - 0.58 * v + 0.16 * u, 0])
      }
      break
    case 'world':
      for (let i = 1; i < 30; i++) {
        const a = (i * Math.PI) / 30,
          r = sin(a)
        surface(Math.round(138 * r), 0, (t) => [r * cos(t * tau), cos(a), r * sin(t * tau)])
      }
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI) / 12
        surface(124, 0, (t) => [cos(a) * sin(t * tau), cos(t * tau), sin(a) * sin(t * tau)], 1)
      }
      break
    case 'book':
      for (const side of [-1, 1]) {
        for (let i = 0; i < 7; i++) {
          const a = 0.15 + i * 0.144
          surface(
            18,
            20,
            (u, v) => [side * u * cos(a), 0.4 - u * sin(a) - 0.15 * sin(u * Math.PI), (v - 0.5) * 1.42],
            i % 2,
          )
        }
      }
      break
  }
  // Interleave surfaces so scattering looks even across the entire form.
  for (let i = points.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[points[i], points[j]] = [points[j], points[i]]
  }
  return points
}
