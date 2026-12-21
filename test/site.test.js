import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile, readdir } from 'node:fs/promises'
import { profile, projects } from '../src/content.js'
import { sculpture } from '../public/sculptures.js'

const read = (name) => readFile(new URL('../dist/' + name, import.meta.url), 'utf8')
const html = await read('index.html')
const home = 'https://xingaofei.com/'

test('主页和分享信息使用正式域名与同一份资料', async () => {
  const person = JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/)[1])
  assert.equal(person.url, home)
  assert.equal(person.name, '邢奥飞')
  assert.equal(person.jobTitle, profile.role)
  assert.deepEqual(
    person.sameAs,
    profile.social.map((item) => item.url),
  )
  assert.ok(html.includes(`rel="canonical" href="${home}"`))
  assert.ok(html.includes(`property="og:image" content="${home}share.jpg"`))
  assert.ok((await read('robots.txt')).includes(home + 'sitemap.xml'))
  assert.ok((await read('sitemap.xml')).includes(`<loc>${home}</loc>`))
})

test('无脚本时保留个人资料、邮箱、微信和三项社交链接', () => {
  const text = html.slice(html.indexOf('<body>'))
  for (const value of [profile.motto, profile.role, profile.previousRole, ...profile.interests]) {
    assert.ok(text.includes(value))
  }
  for (const link of [profile.wechat, 'mailto:' + profile.email, ...profile.social.map((s) => s.url)]) {
    assert.ok(text.includes(`href="${link}"`))
  }
  assert.ok(text.includes(`src="${profile.avatar}"`))
})

test('七件作品的名称、简介与正式地址成对出现', () => {
  const expected = {
    '渠道配置器 CPQ': 'cpq',
    NDX: 'ndx',
    '灵境 Lingjing': 'ai',
    马赛克工具: 'mosaic',
    'Markdown 预览器': 'md',
    '观世 SeeWorld': 'ditu',
    毛选阅读: 'maoxuan',
  }
  assert.equal(projects.length, 7)
  const links = [...html.matchAll(/<a class="project".*?<\/a>/gs)].map(([link]) => link)
  assert.equal(links.length, 7)
  for (const [name, subdomain] of Object.entries(expected)) {
    const entry = projects.find((item) => item.name === name)
    const link = links.find((link) => link.includes('>' + name + '<'))
    assert.ok(link.includes(`href="https://${subdomain}.xingaofei.com/"`))
    assert.ok(link.includes(entry.description))
    assert.ok(link.includes('rel="noopener noreferrer"'))
  }
})

test('图标、脚本、样式和图像均可从构建目录本地读取', async () => {
  const css = await read('style.css')
  const references = [
    ...html.matchAll(/(?:href|src)="([^":]+)"/g),
    ...css.matchAll(/url\(["']?([^"')]+)["']?\)/g),
  ].map(([, name]) => name)
  const assets = await readdir(new URL('../dist/images/', import.meta.url))
  for (const asset of assets) assert.ok(references.includes('images/' + asset))
  for (const file of new Set([...references, 'share.jpg', 'flight.js', 'sculptures.js'])) {
    assert.ok((await read(file)).length > 0)
  }
  assert.doesNotMatch(html, /src="https?:/)
})

test('七组立体预览有独立的几何形状和有效坐标', () => {
  assert.equal(new Set(projects.map((item) => item.art)).size, 7)
  for (const project of projects) {
    const points = sculpture(project.art)
    assert.ok(points.length >= 500 && points.length < 10000, project.art)
    assert.ok(points.every((p) => Object.values(p).every(Number.isFinite)))
  }
})
