import { readFileSync } from 'node:fs'

const paths = {
  pin: '<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.6"/>',
  light:
    '<circle cx="12" cy="12" r="4.3"/><path d="M12 1v2m0 18v2M1 12h2m18 0h2M4.2 4.2l1.5 1.5m12.6 12.6 1.5 1.5M4.2 19.8l1.5-1.5M18.3 5.7l1.5-1.5"/>',
  dark: '<path d="M21.5 14a9.6 9.6 0 0 1-11.7-11.6A9.7 9.7 0 1 0 21.5 14Z"/>',
  system: '<rect x="2" y="3.5" width="20" height="14" rx="2.6"/><path d="M12 18v3m-4 0h8"/>',
  play: '<path d="M6 4v16l13-8Z" fill="currentColor"/>',
  pause: '<path d="M8 5v14m8-14v14" stroke-width="3"/>',
  external: '<path d="M5 19 19 5M6 5h13v13"/>',
  close: '<path d="m5 5 14 14M19 5 5 19"/>',
  mail: '<rect x="1.8" y="4.1" width="20.4" height="15.8" rx="3"/><path d="m3 6 7.7 6.2q1.3 1 2.6 0L21 6"/>',
  copy: '<rect x="8" y="8" width="13" height="13" rx="3"/><path d="M4 16q-1 0-1-2V6q0-3 3-3h8q2 0 2 1"/>',
  grid: [3, 14]
    .map((x) => [3, 14].map((y) => `<rect x="${x}" y="${y}" width="7" height="7" rx="1.7"/>`).join(''))
    .join(''),
  list: '<path d="M8 5h13M8 12h13M8 19h13M3 5h.5M3 12h.5M3 19h.5"/>',
}

export function icon(name) {
  const base = '<svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20"'
  if (paths[name]) {
    return `${base} fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${paths[name]}</svg>`
  }
  const svg = readFileSync(new URL(`icons/${name}.svg`, import.meta.url), 'utf8')
  return `${base} fill="currentColor">${svg.slice(svg.indexOf('<path'))}`
}
