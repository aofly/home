import { readFileSync } from 'node:fs'

const paths = {
  map: '<circle cx="12" cy="12" r="3"/><ellipse cx="12" cy="12" rx="11" ry="6" transform="rotate(-35 12 12)"/><circle cx="4" cy="13" r="1.6" fill="currentColor"/>',
  list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.5M3 12h.5M3 18h.5"/>',
  pause: '<path d="M8 5v14M16 5v14" stroke-width="3"/>',
  play: '<path d="M6 4v16l13-8Z" fill="currentColor"/>',
  plus: '<path d="M5 12h14M12 5v14"/>',
  pin: '<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.6"/>',
  mail: '<rect x="2" y="4.5" width="20" height="15" rx="2"/><path d="m3 6 9 7 9-7"/>',
  system: '<rect x="2" y="3.5" width="20" height="14" rx="2"/><path d="M8 21h8m-4-3v3"/>',
  light: '<circle cx="12" cy="12" r="4.5"/><path d="M12 1v2M1 12h2m9 9v2m9-11h2M4.2 4.2l1.5 1.5m12.6 12.6 1.5 1.5m0-15.6-1.5 1.5M5.7 18.3l-1.5 1.5"/>',
  dark: '<path d="M21.5 14A9.7 9.7 0 0 1 10 2.5 9.7 9.7 0 1 0 21.5 14Z"/>',
  close: '<path d="m5 5 14 14M19 5 5 19"/>',
  external: '<path d="M5 19 19 5M6 5h13v13"/>',
  copy: '<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M15 5V3H3v12h2"/>',
}
export function icon(name) {
  const line = 'fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"'
  const content = paths[name] ?? readFileSync(new URL(`icons/${name}.svg`, import.meta.url), 'utf8').match(/<path[^>]+>/)[0]
  return `<svg class="icon ${name}" viewBox="0 0 24 24" aria-hidden="true" ${paths[name] ? line : 'fill="currentColor"'}>${content}</svg>`
}

export const mark = readFileSync('public/favicon.svg', 'utf8')
  .replace(/<rect[^>]+>/, '').replace('#fff', 'currentColor').replace('#ffca82', 'var(--star)')
  .replace('viewBox="0 0 64 64"', 'class="mark" aria-hidden="true" viewBox="4 4 56 52"')
