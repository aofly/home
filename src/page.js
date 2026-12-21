import { profile as p, projects, scenes } from './content.js'
import { dial, diagram, icon, mark } from './graphics.js'

const url = `https://${p.domain}/`
const title = `${p.name} · ${p.motto}`
const count = n => String(n).padStart(2, '0')
const external = 'target="_blank" rel="noopener noreferrer"'
const wechat = `<a href="${p.wechat}" class="wechat-link" aria-label="微信二维码">${icon('wechat')}<span>微信</span></a>`
const accounts = p.social.map(s => `<a href="${s.url}" aria-label="${s.name}" ${external}>${icon(s.icon)}<span>${s.name}</span></a>`).join('')
const nav = { home: '首页', about: '关于我', works: '试验田', contact: '联系我' }
const themes = { light: '浅色', dark: '深色', system: '跟随系统' }
const person = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: p.name,
  url,
  image: url + p.avatar,
  jobTitle: p.role,
  sameAs: p.social.map(item => item.url),
}

export const html = `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${title}</title>
  <meta name="description" content="${p.description}">
  <meta name="theme-color" content="#f7f6f0">
  <link rel="canonical" href="${url}">
  <link rel="icon" href="favicon.svg" type="image/svg+xml">
  <link rel="apple-touch-icon" href="apple-touch-icon.png">
  <meta property="og:type" content="website">
  <meta property="og:title" content="${title}">
  <meta property="og:site_name" content="${p.name}">
  <meta property="og:description" content="${p.description}">
  <meta property="og:url" content="${url}">
  <meta property="og:image" content="${url}share.jpg">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="${p.name} · 骑行秦岭">
  <meta property="og:locale" content="zh_CN">
  <meta name="twitter:card" content="summary_large_image">
  <script type="application/ld+json">${JSON.stringify(person)}</script>
  <script>
    {
      try {
        const theme = localStorage.getItem('theme')
        if (['light','dark'].includes(theme)) document.documentElement.dataset.theme = theme
      } catch {}
      const root = document.documentElement
      const dark = root.dataset.theme === 'dark' || (!root.dataset.theme && matchMedia('(prefers-color-scheme: dark)').matches)
      root.classList.toggle('night', dark)
      root.classList.add('js')
    }
  </script>
  <link rel="stylesheet" href="style.css">
  <script defer src="main.js"></script>
</head>
<body>
  <a href="#about" class="skip">跳至个人介绍</a>
  <header>
    <a class="brand" href="#home">${mark}${p.domain}</a>
    <nav id="navigation" aria-label="主导航">
      ${Object.entries(nav).map(([id, name]) => `<a href="#${id}">${name}</a>`).join('')}
    </nav>
    <div class="theme enhanced">
      <button class="theme-trigger" aria-expanded="false" aria-controls="themes" aria-label="选择主题">
        ${icon('light')}${icon('dark')}${icon('chevron')}
      </button>
      <div id="themes" hidden>
        ${Object.entries(themes).map(([key,label]) => `<button data-mode="${key}" aria-pressed="false">${icon(key)}${label}${icon('check')}</button>`).join('')}
      </div>
    </div>
    <button class="menu-trigger" aria-controls="navigation" aria-expanded="false" aria-label="导航菜单">${icon('menu')}${icon('close')}</button>
  </header>
  <main>
    <section id="home" aria-label="首页">
      <div class="landscape" aria-hidden="true">
        ${scenes.map((scene,i) => `<div class="scene${i?'':' visible'}" data-title="${scene.title}" data-file="${scene.file}" style="--day:url(images/${scene.file}.webp);--night:url(images/${scene.file}-night.webp)"></div>`).join('')}
        ${dial}
      </div>
      <div class="identity">
        <div class="location">${icon('pin')}${p.province} · ${p.city}<time data-zone="${p.timeZone}"></time></div>
        <h1>${p.name}</h1>
        <p>${p.motto}</p>
        <div class="social">${wechat}${accounts}<a href="mailto:${p.email}" aria-label="发送邮件">${icon('mail')}<span>${p.email}</span></a></div>
      </div>
      <div class="hero-bottom">
        <a class="explore" href="#about" aria-label="向下探索，关于我">${icon('arrow')}向下探索</a>
        <div class="scenes enhanced" role="group" aria-label="切换风景">
          <div class="caption" aria-live="polite" aria-atomic="true"><span>${scenes[0].title}</span><b>01</b> / ${count(scenes.length)}</div>
          <button aria-label="上一幅" data-step="-1">${icon('arrow')}</button>
          <button aria-label="下一幅" data-step="1">${icon('arrow')}</button>
        </div>
      </div>
    </section>
    <section class="section" id="about">
      <h2>关于我</h2>
      <div class="bio">
        <img loading="lazy" width="128" height="128" alt="${p.name}的头像" src="${p.avatar}">
        <div>
          <p>你好，我是${p.name}，生活在${p.city}。</p>
          <p>现任 ${p.role}，曾任 ${p.previousRole}。</p>
          <ul>${p.interests.map(item => `<li>${item}</li>`).join('')}</ul>
        </div>
      </div>
    </section>
    <section class="section" id="works">
      <div class="exhibit">
        <h2>试验田<sup>${count(projects.length)}</sup></h2>
        <div class="print" aria-hidden="true"></div>
      </div>
      <ol>${projects.map((item,i) => `
        <li><a href="${item.url}" ${external}>
          <span class="index">${count(i+1)}</span>
          <div class="drawing">${diagram(item.art)}</div>
          <div><h3>${item.name}</h3><p>${item.description}</p></div>
          ${icon('external')}
        </a></li>`).join('')}
      </ol>
    </section>
    <section class="section" id="contact">
      <h2>联系我</h2>
      <div>
        <div class="email">
          <a href="mailto:${p.email}">${p.email}</a>
          <button class="enhanced" aria-label="复制邮箱地址">${icon('copy')}</button>
          <span role="status"></span>
        </div>
        <div class="accounts">${wechat}${accounts}</div>
      </div>
    </section>
  </main>
  <footer><span>© ${p.name} · ${p.domain}</span><a href="#home">返回顶部 ${icon('arrow')}</a></footer>
  <dialog aria-labelledby="qr-title">
    <h2 id="qr-title">微信</h2>
    <button aria-label="关闭">${icon('close')}</button>
    <img width="810" height="924" loading="lazy" src="${p.wechat}" alt="${p.name}的微信二维码">
  </dialog>
</body>
</html>`
