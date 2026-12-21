import { profile as p, projects } from './content.js'
import { icon, mark } from './graphics.js'

const url = `https://${p.domain}/`
const title = `${p.name} · ${p.motto}`
const external = 'target="_blank" rel="noopener noreferrer"'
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
  <meta name="theme-color" content="#e1eef8">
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
  <meta property="og:image:alt" content="${p.name} · 作品星图">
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
    }
  </script>
  <link rel="stylesheet" href="style.css">
  <script defer src="main.js"></script>
  <script defer src="orbit.js"></script>
</head>
<body>
  <main>
    <div class="sky" aria-hidden="true"><canvas id="stars"></canvas></div>

    ${mark}
    <div class="place">${icon('pin')}${p.province} · ${p.city}<time data-zone="${p.timeZone}"></time></div>
    <div class="settings enhanced">
      <div class="switch" role="group" aria-label="主题">
        ${Object.entries(themes).map(([key,label]) => `
          <button data-mode="${key}" aria-label="${label}" aria-pressed="false">${icon(key)}</button>`).join('')}
      </div>
      <button class="motion" aria-label="暂停动态效果">${icon('pause')}${icon('play')}</button>
    </div>

    <div class="identity">
      <a class="about" href="#profile" data-dialog="profile">
        <img width="40" height="40" src="${p.avatar}" alt="${p.name}的头像">
        关于我 ${icon('plus')}
      </a>
      <h1>${p.name}</h1>
      <p>${p.motto}</p>
      <div class="social">
        <a href="${p.wechat}" data-dialog="wechat" aria-label="微信">${icon('wechat')}</a>
        ${p.social.map(s => `<a href="${s.url}" aria-label="${s.name}" ${external}>${icon(s.icon)}</a>`).join('')}
        <a href="mailto:${p.email}" data-dialog="mail" aria-label="邮箱">${icon('mail')}</a>
      </div>
    </div>

    <div class="views switch enhanced" role="group" aria-label="作品视图">
      <button aria-pressed="true" data-view="atlas">${icon('map')}作品星图</button>
      <button aria-pressed="false" data-view="index">${icon('list')}列表</button>
    </div>
    <section class="orrery" aria-label="作品">
      <canvas id="orbits" aria-hidden="true"></canvas>
      <div class="planet" aria-hidden="true"></div>
      <ol>
        ${projects.map(({url, name, description, art}) => `
        <li style="--day:url(images/light/${art}.webp);--night:url(images/dark/${art}.webp)">
          <a class="project" href="${url}" ${external}>
            <span class="moon"></span>
            <span class="label">${name} ${icon('external')}</span>
            <span class="description">${description}</span>
          </a>
        </li>`).join('')}
      </ol>
    </section>
  </main>

  <dialog id="profile" aria-labelledby="profile-title">
    <button aria-label="关闭">${icon('close')}</button>
    <img width="80" height="80" src="${p.avatar}" alt="">
    <h2 id="profile-title">${p.name}</h2>
    <p>现居${p.province}${p.city}，现任 ${p.role}，曾任 ${p.previousRole}。</p>
    <p>喜欢${p.interests.join('、')}。</p>
  </dialog>
  <dialog id="wechat" aria-labelledby="qr-title">
    <button aria-label="关闭">${icon('close')}</button>
    <h2 id="qr-title">微信</h2>
    <img width="810" height="924" loading="lazy" src="${p.wechat}" alt="${p.name}的微信二维码">
  </dialog>
  <dialog id="mail" aria-labelledby="mail-title">
    <button aria-label="关闭">${icon('close')}</button>
    <h2 id="mail-title">邮箱</h2>
    <a href="mailto:${p.email}">${p.email}</a>
    <button class="copy" aria-label="复制邮箱地址">${icon('copy')}</button>
    <p role="status"></p>
  </dialog>
</body>
</html>`
