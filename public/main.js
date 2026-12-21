'use strict'

const root = document.documentElement
const systemDark = matchMedia('(prefers-color-scheme: dark)')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const themes = document.querySelectorAll('[data-mode]')
const views = document.querySelectorAll('[data-view]')
const motion = document.querySelector('.motion')

function updateTheme() {
  const choice = root.dataset.theme || 'system'
  const dark = choice === 'system' ? systemDark.matches : choice === 'dark'
  root.classList.toggle('night', dark)
  document.querySelector('meta[name="theme-color"]').content = dark ? '#071120' : '#e1eef8'
  for (const button of themes) button.setAttribute('aria-pressed', button.dataset.mode === choice)
}
updateTheme()
systemDark.addEventListener('change', updateTheme)
for (const button of themes) {
  button.onclick = () => {
    root.dataset.theme = button.dataset.mode
    try { localStorage.setItem('theme', root.dataset.theme) } catch { /* Storage is optional. */ }
    updateTheme()
  }
}

function pause(stopped) {
  root.classList.toggle('paused', stopped)
  motion.setAttribute('aria-label', stopped ? '播放动态效果' : '暂停动态效果')
}
pause(reduced.matches)
reduced.addEventListener('change', () => pause(reduced.matches))
motion.onclick = () => pause(!root.classList.contains('paused'))

const time = document.querySelector('time')
const format = new Intl.DateTimeFormat('zh-CN', {
  timeZone: time.dataset.zone, hourCycle: 'h23', hour: '2-digit', minute: '2-digit', second: '2-digit',
})
function tick() { time.textContent = format.format(new Date()) }
tick()
setInterval(tick, 1000)

for (const link of document.querySelectorAll('[data-dialog]')) {
  const dialog = document.getElementById(link.dataset.dialog)
  if (!dialog.showModal) continue
  link.setAttribute('aria-haspopup', 'dialog')
  link.onclick = event => {
    event.preventDefault()
    dialog.showModal()
  }
  dialog.querySelector('button').onclick = () => dialog.close()
  dialog.onclick = event => {
    if (event.target !== dialog) return
    const { left, right, top, bottom } = dialog.getBoundingClientRect()
    if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) dialog.close()
  }
}

const feedback = document.querySelector('#mail p')
document.querySelector('.copy').onclick = async () => {
  try {
    await navigator.clipboard.writeText(document.querySelector('#mail a').textContent)
    feedback.textContent = '邮箱地址已复制'
  } catch {
    feedback.textContent = '请选中邮箱地址手动复制'
  }
}
document.querySelector('#mail').onclose = () => { feedback.textContent = '' }

// Move the same planets between their orbit and their row in the index.
const moons = [...document.querySelectorAll('.moon')]
function positions() { return moons.map(moon => moon.getBoundingClientRect()) }

for (const button of views) {
  button.onclick = () => {
    if (button.getAttribute('aria-pressed') === 'true') return
    const before = positions()
    root.classList.toggle('index', button.dataset.view === 'index')
    for (const item of views) item.setAttribute('aria-pressed', item === button)
    if (root.classList.contains('paused') || !Element.prototype.animate) return
    const after = positions()
    moons.forEach((moon, i) => {
      const dx = before[i].left - after[i].left
      const dy = before[i].top - after[i].top
      moon.animate([{ translate: `${dx}px ${dy}px` }, { translate: '0 0' }],
        { duration: 480, easing: 'cubic-bezier(.2,.74,.28,1)' })
    })
  }
}
root.classList.add('ready')
