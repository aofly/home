const root = document.documentElement
root.classList.add('ready')
const setOption = (group, key) => {
  document.querySelectorAll(`button[data-${group}]`).forEach((button) => {
    button.setAttribute('aria-pressed', button.dataset[group] === key)
  })
}

const scheme = matchMedia('(prefers-color-scheme: dark)')
function applyTheme(mode = root.dataset.mode || 'system') {
  if (mode === 'system') delete root.dataset.mode
  else root.dataset.mode = mode
  setOption('theme', mode)
  const dark = mode === 'system' ? scheme.matches : mode === 'dark'
  document.querySelector('[name=theme-color]').content = dark ? '#050f26' : '#badbff'
  root.classList.toggle('night', dark)
}
applyTheme()
scheme.addEventListener('change', () => applyTheme())
for (const button of document.querySelectorAll('[data-theme]')) {
  button.onclick = () => {
    applyTheme(button.dataset.theme)
    try {
      localStorage.setItem('theme', button.dataset.theme)
    } catch {}
  }
}

const clock = document.querySelector('time')
const time = new Intl.DateTimeFormat('zh-CN', {
  timeZone: clock.dataset.zone,
  hour12: false,
  timeStyle: 'medium',
})
const tick = () => {
  clock.textContent = time.format(new Date())
}
tick()
setInterval(tick, 1000)

const work = document.querySelector('.work')
for (const button of document.querySelectorAll('[data-layout]')) {
  button.onclick = () => {
    present(null)
    const layout = button.dataset.layout
    setOption('layout', layout)
    work.classList.toggle('list', layout === 'list')
  }
}

for (const link of document.querySelectorAll('[data-dialog]')) {
  const dialog = document.getElementById(link.dataset.dialog)
  if (!dialog.showModal) continue
  link.onclick = (event) => {
    event.preventDefault()
    dialog.showModal()
  }
  dialog.querySelector('.close').onclick = () => dialog.close()
  dialog.onclick = (event) => {
    if (event.target !== dialog) return
    const { left, right, top, bottom } = dialog.getBoundingClientRect()
    if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom)
      dialog.close()
  }
}
document.querySelector('#mail').onclose = () => {
  document.querySelector('#mail p').textContent = ''
}

document.querySelector('.copy').onclick = async () => {
  const address = document.querySelector('#mail a')
  const message = document.querySelector('#mail p')
  try {
    await navigator.clipboard.writeText(address.textContent)
    message.textContent = '邮箱地址已复制'
  } catch {
    getSelection().selectAllChildren(address)
    message.textContent = '请手动复制邮箱地址'
  }
}

const art = document.querySelector('.art')
const caption = document.querySelector('.preview')
const identity = document.querySelector('.identity')
let timer, showForm, current
function present(project) {
  clearTimeout(timer)
  if (current === project || !showForm) return
  current?.classList.remove('selected')
  current = project
  if (project) {
    project.classList.add('selected')
    caption.querySelector('strong').textContent = project.querySelector('.title').textContent
    caption.querySelector('span').textContent = project.querySelector('.description').textContent
  }
  showForm(project?.dataset.art)
  caption.classList.toggle('visible', !!project)
  art.classList.toggle('showing', !!project)
  identity.classList.toggle('inspecting', !!project)
}

function preview(project) {
  clearTimeout(timer)
  if (work.classList.contains('list')) return
  timer = setTimeout(() => present(project), current ? 65 : 150)
}
for (const project of document.querySelectorAll('.project')) {
  project.onpointerenter = (event) => {
    if (event.pointerType === 'mouse') preview(project)
  }
  project.onpointerleave = (event) => {
    if (event.pointerType === 'mouse') preview(null)
  }
  project.onfocus = () => {
    if (project.matches(':focus-visible')) preview(project)
  }
  project.onblur = () => preview(null)
}

// A horizontal touch gesture scrubs the gallery. Vertical scrolling, zooming,
// and single taps on the links retain their native behaviour.
let start,
  dragging = false
const shelf = work.querySelector('ul')
shelf.addEventListener('pointerdown', (event) => {
  dragging = false
  if (event.pointerType !== 'touch' || work.classList.contains('list') || !showForm) return
  start = event.clientX
})
shelf.addEventListener('pointermove', (event) => {
  if (start == null || event.pointerType !== 'touch') return
  if (!dragging && Math.abs(event.clientX - start) < 12) return
  dragging = true
  const project = document.elementFromPoint(event.clientX, event.clientY)?.closest('.project')
  if (project) present(project)
})
function release() {
  if (start != null && dragging) preview(null)
  start = null
}
shelf.addEventListener('pointerup', release)
shelf.addEventListener('pointercancel', release)
shelf.addEventListener('click', (event) => {
  if (dragging && event.detail && event.pointerType !== 'mouse') event.preventDefault()
  dragging = false
})
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') present(null)
})
const control = document.querySelector('#motion')
import('./flight.js')
  .then(({ flight }) => {
    showForm = flight(art, control)
  })
  .catch(() => {
    control.hidden = true
  })
