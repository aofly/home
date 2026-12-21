import { cp, rm, writeFile } from 'node:fs/promises'
import { html } from '../src/page.js'
import { profile } from '../src/content.js'

await rm('dist', { recursive: true, force: true })
await cp('public', 'dist', { recursive: true })
await writeFile('dist/index.html', html)
const url = `https://${profile.domain}/`
await writeFile('dist/robots.txt', `User-agent: *\nAllow: /\nSitemap: ${url}sitemap.xml\n`)
await writeFile(
  'dist/sitemap.xml',
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${url}</loc></url>
</urlset>\n`,
)
console.log('已生成 dist/')
