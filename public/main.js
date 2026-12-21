'use strict'

const root = document.documentElement
const header = document.querySelector('header')
const themes = document.querySelector('#themes')
const navigation = document.querySelector('nav')
const themeTrigger = document.querySelector('.theme-trigger')
const menuTrigger = document.querySelector('.menu-trigger')
const systemDark = matchMedia('(prefers-color-scheme: dark)')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')

function updateTheme() {
  const choice = root.dataset.theme || 'system'
  const dark = choice === 'system' ? systemDark.matches : choice === 'dark'
  root.classList.toggle('night', dark)
  document.querySelector('meta[name="theme-color"]').content = dark ? '#0f1723' : '#f7f6f0'
  for (const button of themes.children) {
    button.setAttribute('aria-pressed', button.dataset.mode === choice)
  }
}
updateTheme()
systemDark.addEventListener('change', updateTheme)
themes.addEventListener('click', event => {
  const mode = event.target.closest('button')?.dataset.mode
  if (!mode) return
  if (mode === 'system') delete root.dataset.theme
  else root.dataset.theme = mode
  try { localStorage.setItem('theme', mode) } catch { /* Storage is optional. */ }
  updateTheme()
  closeMenus(true)
})

function closeMenus(restoreFocus = false) {
  for (const trigger of [menuTrigger, themeTrigger]) {
    if (restoreFocus && trigger.getAttribute('aria-expanded') === 'true') trigger.focus()
    trigger.setAttribute('aria-expanded', 'false')
  }
  navigation.classList.remove('open')
  themes.hidden = true
}
for (const trigger of [themeTrigger, menuTrigger]) {
  trigger.addEventListener('click', () => {
    const opening = trigger.getAttribute('aria-expanded') !== 'true'
    closeMenus()
    if (!opening) return
    trigger.setAttribute('aria-expanded', 'true')
    if (trigger === themeTrigger) themes.hidden = false
    else {
      navigation.classList.add('open')
      navigation.querySelector('a').focus({ preventScroll: true })
    }
  })
}
document.addEventListener('click', e => {
  if (!e.target.closest('.theme,.menu-trigger')) closeMenus()
})
document.addEventListener('focusin', e => {
  if (!header.contains(e.target)) closeMenus()
})
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeMenus(true)
})
matchMedia('(max-width: 760px)').addEventListener('change', () => closeMenus())

const links = [...navigation.children]
const sections = links.map(link => document.querySelector(link.hash))
function updateNavigation() {
  header.classList.toggle('compact', scrollY > 40)
  const end = Math.ceil(scrollY + innerHeight) >= root.scrollHeight - 1
  let index = 0
  sections.forEach((section, i) => {
    if (end || section.getBoundingClientRect().top < innerHeight * .32) index = i
  })
  if (links[index].hasAttribute('aria-current')) return
  links.forEach((link, i) => {
    if (index === i) link.setAttribute('aria-current', 'location')
    else link.removeAttribute('aria-current')
  })
}
updateNavigation()
window.addEventListener('scroll', updateNavigation, { passive: true })
window.addEventListener('resize', updateNavigation)

const clock = document.querySelector('time')
const formatter = new Intl.DateTimeFormat('zh-CN', { timeZone: clock.dataset.zone, timeStyle: 'medium', hourCycle: 'h23' })
function tick() { clock.textContent = formatter.format(new Date()) }
tick()
setInterval(tick, 1000)

const scenes = [...document.querySelectorAll('.scene')]
const caption = document.querySelector('.caption')
const orbit = document.querySelector('.orbit')
let current = 0
let clearPrevious
let turn = 0
async function changeScene(step) {
  turn += step
  const index = (turn % scenes.length + scenes.length) % scenes.length
  const scene = scenes[index]
  // Decode before switching. Ignore late responses after another tap.
  const image = new Image()
  const request = turn
  image.src = `images/${scene.dataset.file}${root.classList.contains('night') ? '-night' : ''}.webp`
  try {
    await image.decode()
  } catch {
    if (turn === request) turn = current
    return
  }
  if (turn !== request || index === current) return
  clearTimeout(clearPrevious)
  const previous = scenes[current]
  for (const item of scenes) item.classList.remove('previous', 'visible', 'reveal')
  previous.classList.add('previous')
  scene.classList.add('visible', 'reveal')
  clearPrevious = setTimeout(() => previous.classList.remove('previous'), 750)
  current = index
  caption.querySelector('span').textContent = scene.dataset.title
  caption.querySelector('b').textContent = String(index + 1).padStart(2, '0')
  orbit.style.transform = `rotate(${27+turn*120}deg)`
}
document.querySelectorAll('[data-step]').forEach(button => {
  button.addEventListener('click', () => changeScene(Number(button.dataset.step)))
})
const home = document.querySelector('#home')
let start
home.addEventListener('touchstart', e => { start = e.touches.length === 1 ? e.touches[0] : null }, { passive: true })
home.addEventListener('touchend', e => {
  if (!start) return
  const dx = e.changedTouches[0].clientX - start.clientX
  const dy = e.changedTouches[0].clientY - start.clientY
  if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy)*2) changeScene(dx < 0 ? 1 : -1)
})
const ticks = document.querySelector('.ticks')
home.addEventListener('pointermove', e => {
  if (!reduced.matches && e.pointerType === 'mouse') {
    ticks.style.transform = `rotate(${(e.clientX / innerWidth - .5) * 36}deg)`
  }
})
home.addEventListener('pointerleave', () => { ticks.style.transform = '' })

const exhibit = document.querySelector('.print')
for (const item of document.querySelectorAll('#works a')) {
  function show() { exhibit.replaceChildren(item.querySelector('svg').cloneNode(true)) }
  if (!exhibit.firstChild) show()
  item.addEventListener('mouseenter', show)
  item.addEventListener('focus', show)
}

const dialog = document.querySelector('dialog')
for (const link of document.querySelectorAll('.wechat-link')) {
  link.addEventListener('click', e => {
    if (!dialog.showModal) return
    e.preventDefault()
    dialog.showModal()
  })
}
dialog.querySelector('button').onclick = () => dialog.close()
dialog.addEventListener('click', e => {
  if (e.target !== dialog) return
  const box = dialog.getBoundingClientRect()
  if (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom) dialog.close()
})

const copy = document.querySelector('.email button')
const feedback = document.querySelector('.email span')
let clearFeedback
copy.onclick = async () => {
  try {
    await navigator.clipboard.writeText(document.querySelector('.email a').textContent)
    feedback.textContent = '邮箱地址已复制'
  } catch {
    feedback.textContent = '请选中邮箱地址手动复制'
  }
  clearTimeout(clearFeedback)
  clearFeedback = setTimeout(() => { feedback.textContent = '' }, 2400)
}
