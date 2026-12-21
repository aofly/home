import { profile as p, projects } from './content.js'
import { icon } from './icons.js'

const url = `https://${p.domain}/`
const title = `${p.name} · ${p.motto}`
const external = 'target="_blank" rel="noopener noreferrer"'
const person = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: p.name,
  url,
  image: url + p.avatar,
  jobTitle: p.role,
  sameAs: p.social.map((item) => item.url),
}
const escape = (text) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;')
function options(group, label, choices, selected) {
  return `<div class="options" role="group" aria-label="${label}">
    ${Object.entries(choices)
      .map(
        ([key, name]) =>
          `<button data-${group}="${key}" aria-label="${name}" title="${name}" aria-pressed="${key === selected}">${icon(key)}</button>`,
      )
      .join('')}
  </div>`
}
const close = `<button class="close" aria-label="关闭" autofocus>${icon('close')}</button>`

export const html = `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${escape(title)}</title>
  <meta name="description" content="${escape(p.description)}">
  <meta name="theme-color" content="#badbff">
  <link rel="canonical" href="${url}">
  <link rel="icon" href="favicon.svg" type="image/svg+xml">
  <link rel="apple-touch-icon" href="apple-touch-icon.png">
  <meta property="og:type" content="website">
  <meta property="og:title" content="${escape(title)}">
  <meta property="og:site_name" content="${escape(p.name)}">
  <meta property="og:description" content="${escape(p.description)}">
  <meta property="og:url" content="${url}">
  <meta property="og:image" content="${url}share.jpg">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="${escape(p.name)}与折纸飞鸟">
  <meta property="og:locale" content="zh_CN">
  <meta name="twitter:card" content="summary_large_image">
  <script type="application/ld+json">${JSON.stringify(person).replaceAll('<', '\\u003c')}</script>
  <script>
    try {
      const mode = localStorage.getItem('theme')
      if (['light','dark'].includes(mode)) document.documentElement.dataset.mode = mode
    } catch {}
    const root = document.documentElement
    const dark = root.dataset.mode === 'dark' || (!root.dataset.mode && matchMedia('(prefers-color-scheme: dark)').matches)
    root.classList.toggle('night', dark)
  </script>
  <link rel="stylesheet" href="style.css">
  <script type="module" src="main.js"></script>
</head>
<body>
  <div class="sky"></div>
  <header>
    <div class="place">${icon('pin')}${p.province} · ${p.city}<time data-zone="${p.timeZone}"></time></div>
    <div class="settings">
      <button id="motion" aria-label="暂停动画">${icon('pause')}${icon('play')}</button>
      ${options('theme', '主题', { light: '浅色', dark: '深色', system: '跟随系统' }, 'system')}
    </div>
  </header>
  <div class="stage">
    <main>
      <section class="scene" aria-label="个人简介">
        <div class="art" aria-hidden="true">
          <img class="bird" src="images/flight.webp" width="1536" height="1024" fetchpriority="high" alt="">
          <canvas></canvas>
        </div>
        <div class="identity">
          <details id="about">
            <summary>
              <img src="${p.avatar}" width="52" height="52" alt="${p.name}的头像">
              <span>关于我 ${icon('external')}</span>
              <span>收起 ${icon('close')}</span>
            </summary>
            <div class="bio">
              <strong>${escape(p.name)}</strong>
              <p>现居${p.province}${p.city}，曾任 ${p.previousRole}。<br>现在是 ${p.role}。</p>
              <p>喜欢${p.interests.join('、')}。</p>
            </div>
          </details>
          <div class="intro">
            <h1>${escape(p.name)}</h1>
            <p class="motto">${escape(p.motto)}</p>
          </div>
          <nav aria-label="社交与联系">
            <a href="${p.wechat}" data-dialog="wechat" aria-label="微信">${icon('wechat')}</a>
            ${p.social.map((s) => `<a href="${s.url}" aria-label="${s.name}" ${external}>${icon(s.icon)}</a>`).join('')}
            <a href="mailto:${p.email}" data-dialog="mail" aria-label="邮箱">${icon('mail')}</a>
          </nav>
          <div class="preview" aria-hidden="true">
            <strong></strong><span></span>
          </div>
        </div>
      </section>
      <section class="work" aria-labelledby="work-heading">
        <div class="bar">
          <h2 id="work-heading">我的作品</h2>
          <div class="line"></div>
          ${options('layout', '作品视图', { grid: '图标视图', list: '列表视图' }, 'grid')}
        </div>
        <ul>
          ${projects
            .map(
              ({ name, description, url, art }) => `<li>
            <a class="project" data-art="${art}" href="${escape(url)}" ${external}>
              <img src="images/${art}.webp" width="88" height="88" alt="">
              <span class="title">${escape(name)}</span>
              <span class="description">${escape(description)}</span>
              ${icon('external')}
            </a>
          </li>`,
            )
            .join('')}
        </ul>
      </section>
    </main>
  </div>
  <dialog id="wechat" aria-labelledby="qr-title">
    ${close}
    <h2 id="qr-title">微信</h2>
    <img width="810" height="924" loading="lazy" src="${p.wechat}" alt="${p.name}的微信二维码">
  </dialog>
  <dialog id="mail" aria-labelledby="mail-title">
    ${close}
    <h2 id="mail-title">邮箱</h2>
    <a href="mailto:${p.email}">${p.email}</a>
    <button class="copy" aria-label="复制邮箱地址">${icon('copy')}</button>
    <p role="status"></p>
  </dialog>
</body>
</html>
`
