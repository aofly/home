import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile, stat } from 'node:fs/promises'
import { profile, projects, scenes } from '../src/content.js'

const read = file => readFile(`dist/${file}`, 'utf8')
const page = await read('index.html')

test('页面正文和联系方式随 HTML 直接输出', () => {
  assert.ok(page.includes(`<h1>${profile.name}</h1>`))
  for (const value of [
    profile.role, profile.previousRole, profile.motto, ...profile.interests,
    `mailto:${profile.email}`, profile.wechat, ...profile.social.map(item => item.url),
  ]) assert.ok(page.includes(value), value)
  assert.doesNotMatch(page, /\bundefined\b/)
})

test('每个作品有唯一的 HTTPS 入口、简介和配图', () => {
  assert.equal(new Set(projects.map(p => p.url)).size, projects.length)
  for (const project of projects) {
    assert.equal(new URL(project.url).protocol, 'https:')
    assert.equal(page.split(`href="${project.url}"`).length, 2)
    assert.ok(page.includes(`<h3>${project.name}</h3><p>${project.description}</p>`))
  }
  const ids = [...page.matchAll(/ id="([^"]+)"/g)].map(match => match[1])
  assert.equal(new Set(ids).size, ids.length)
  for (const [, id] of page.matchAll(/href="#([^"]+)"/g)) assert.ok(ids.includes(id))
})

test('所有本地资源以及日夜图像均存在', async () => {
  const assets = ['share.jpg', 'paper.svg']
  for (const [, path] of page.matchAll(/(?:src|href)="([^"#]+)"/g)) {
    if (!path.includes(':')) assets.push(path)
  }
  for (const { file } of scenes) {
    assets.push(`images/${file}.webp`, `images/${file}-night.webp`)
  }
  for (const path of assets) assert.ok((await stat(`dist/${path}`)).size > 0, path)
})

test('分享信息、结构化数据及站点地图使用相同的正式域名', async () => {
  const url = `https://${profile.domain}/`
  const person = JSON.parse(page.match(/application\/ld\+json">([^<]+)/)[1])
  assert.equal(person.name, profile.name)
  assert.equal(person.url, url)
  assert.ok(page.includes(`rel="canonical" href="${url}"`))
  assert.ok(page.includes(`property="og:image" content="${url}share.jpg"`))
  assert.ok((await read('sitemap.xml')).includes(`<loc>${url}</loc>`))
  assert.ok((await read('robots.txt')).includes(`${url}sitemap.xml`))
})
