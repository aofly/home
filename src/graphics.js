import { readFileSync } from 'node:fs'

const paths = {
  pin: '<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.6"/>',
  mail: '<rect x="2" y="4.5" width="20" height="15" rx="2"/><path d="m3 6 9 7 9-7"/>',
  system: '<rect x="2" y="3.5" width="20" height="14" rx="2"/><path d="M8 21h8m-4-3v3"/>',
  light: '<circle cx="12" cy="12" r="4.5"/><path d="M12 1v2M1 12h2m9 9v2m9-11h2M4.2 4.2l1.5 1.5m12.6 12.6 1.5 1.5m0-15.6-1.5 1.5M5.7 18.3l-1.5 1.5"/>',
  dark: '<path d="M21.5 14A9.7 9.7 0 0 1 10 2.5 9.7 9.7 0 1 0 21.5 14Z"/>',
  check: '<path d="m4 12 5 5L20 6"/>',
  close: '<path d="m5 5 14 14M19 5 5 19"/>',
  menu: '<path d="M2 8h20M2 16h20"/>',
  chevron: '<path d="m6 9 6 6 6-6"/>',
  arrow: '<path d="M2 12h19m-7-7 7 7-7 7"/>',
  external: '<path d="M5 19 19 5M6 5h13v13"/>',
  copy: '<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M15 5V3H3v12h2"/>',
}
export function icon(name) {
  const line = 'fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"'
  const content = paths[name] ?? readFileSync(new URL(`icons/${name}.svg`, import.meta.url), 'utf8').match(/<path[^>]+>/)[0]
  return `<svg class="icon ${name}" viewBox="0 0 24 24" aria-hidden="true" ${paths[name] ? line : 'fill="currentColor"'}>${content}</svg>`
}

export const mark = readFileSync('public/favicon.svg', 'utf8')
  .replace(/<rect[^>]+>/, '').replace('#151719', 'currentColor').replace('#fa421e', 'var(--accent)')
  .replace('viewBox="0 0 48 48"', 'class="mark" aria-hidden="true" viewBox="3 5 40 33"')

const repeat = (n, draw) => Array.from({ length: n }, (_, i) => draw(i)).join('')

// The dial shares the sun’s centre and scales with the artwork, even when cropped.
export const dial = `
  <svg class="dial" viewBox="-400 -400 800 800" aria-hidden="true" fill="none" stroke="currentColor">
    <defs><linearGradient id="fade" x2="0" y2="1"><stop offset="46%" stop-color="white"/><stop offset="63%"/></linearGradient>
      <mask id="horizon"><rect x="-400" y="-400" width="800" height="800" fill="url(#fade)"/></mask>
    </defs>
    <g mask="url(#horizon)">
      <circle r="288" opacity=".45" stroke-width=".8"/>
      <circle r="362" opacity=".46" stroke-dasharray="2 7"/>
      <g class="ticks" opacity=".65">
        ${repeat(120, i => `<path transform="rotate(${3*i})" d="M0 -298v-${i%10 ? 5 : 15}"/>`)}
      </g>
      <path opacity=".58" d="M-385 0h48M337 0h48M0-385v46"/>
      <g class="orbit">
        <circle cx="-288" r="6" fill="var(--accent)" stroke="none"/>
        <circle cy="-362" r="5" fill="currentColor" stroke="none"/>
        <path transform="rotate(55)" d="M-10-362h20M0-372v20"/>
      </g>
    </g>
  </svg>`

const art = {
  server: repeat(3, i => `
    <g transform="translate(0 ${i*54-54})">
      <path fill="var(--paper)" d="M-111 0 0-52 111 0v33L0 85-111 33Z"/>
      <path d="M-111 0 0 52 111 0M0 52v33"/>
      ${repeat(19, j => `<path d="M${10+j*5} ${55-j*2.34}v17"/>`)}
      <path d="m-100 20 38 18" stroke="var(--accent)" stroke-width="6"/>
      <circle cx="-17" cy="60" r="4" fill="currentColor"/>
    </g>`),
  chart: repeat(24, i => `<path d="M-115 ${92-i*4}l42 -36 29 18 56 -${44+i*2} 36 18 70 -70"
    ${i===23 ? 'stroke="var(--accent)" stroke-width="6"' : ''}/>`),
  neural: repeat(32, i => `<ellipse rx="54" ry="106" cy="-21" transform="rotate(${i*11.25})" ${i%4?'':'stroke="var(--accent)"'}/>`),
  pixel: repeat(100, i => `<rect x="${i%10*22-110}" y="${Math.floor(i/10)*22-110}" width="22" height="22"
    fill="${i%7?'currentColor':'var(--accent)'}" opacity="${.1 + Math.sin(i*785)**2*.9}" stroke="none"/>`),
  page: `<g transform="skewY(-14)">${repeat(6,i => `<rect fill="var(--paper)" x="${-94+i*7}" y="${-72-i*7}" width="150" height="186"/>`)}
    <path stroke="var(--accent)" stroke-width="8" d="M-32-43v-39l19 22 19-22v39m36-42v40m-16-16 16 16 16-16"/>
    <path d="M-32-14h96m-96 16h96m-96 16h96m-96 16h63"/></g>`,
  world: `<g transform="rotate(23)">${repeat(9, i => `<ellipse rx="${Math.round(112*Math.cos(i*.17))}" ry="112"/>
    <ellipse cy="${Math.round(112*Math.sin((i-4)*.32))}" rx="${Math.round(112*Math.cos((i-4)*.32))}" ry="9"/>`)}
    <ellipse rx="151" ry="32" stroke="var(--accent)" stroke-width="4" transform="rotate(-44)"/></g>`,
  book: repeat(16, i => `<path d="M0 110Q-38 ${90-i*3} -${122-i*4} ${102-i*6}v-149Q-36 ${-59-i*3} 0-39Q36 ${-59-i*3} ${122-i*4} ${-47-i*6}v149Q38 ${90-i*3} 0 110Z"
    fill="var(--paper)" ${i===15?'stroke="var(--accent)" stroke-width="4"':''}/>`),
}

export function diagram(key) {
  return `<svg viewBox="-160 -160 320 320" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6">${art[key]}</svg>`
}
