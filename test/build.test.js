import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile, stat } from 'node:fs/promises'
import { profile, projects } from '../src/content.js'

const read = file => readFile(`dist/${file}`, 'utf8')
const page = await read('index.html')
const css = await read('style.css')

test('个人资料、社交账号及联系方式随 HTML 输出，保留无脚本入口', () => {
  assert.ok(page.includes(`<h1>${profile.name}</h1>`))
  for (const value of [
    profile.role, profile.previousRole, profile.motto, ...profile.interests, profile.avatar,
    `mailto:${profile.email}`, `href="${profile.wechat}"`, 'href="#profile"',
    ...profile.social.map(item => item.url),
  ]) assert.ok(page.includes(value), value)
  assert.doesNotMatch(page, /\bundefined\b/)
  assert.equal((page.match(/class="social"/g) || []).length, 1)
})

test('星图与列表共用七个正式外链，每个链接都包含作品名和简介', () => {
  const domains = ['cpq', 'ndx', 'ai', 'mosaic', 'md', 'ditu', 'maoxuan']
  assert.deepEqual(projects.map(p => p.url), domains.map(sub => `https://${sub}.xingaofei.com/`))
  const links = [...page.matchAll(/<a class="project" href="([^"]+)"([^>]*)>([\s\S]*?)<\/a>/g)]
  assert.equal(links.length, projects.length)
  for (const { url, name, description } of projects) {
    const [, , attrs, content] = links.find(([, href]) => href === url)
    assert.equal(page.split(`href="${url}"`).length, 2)
    assert.match(attrs, /target="_blank" rel="noopener noreferrer"/)
    assert.ok(content.includes(name) && content.includes(description))
  }
})

test('弹窗目标、主题选项及视图开关完整', () => {
  const ids = [...page.matchAll(/ id="([^"]+)"/g)].map(match => match[1])
  assert.equal(new Set(ids).size, ids.length)
  for (const [, id] of page.matchAll(/(?:data-dialog|aria-labelledby|href)="#?([\w-]+)"/g)) {
    assert.ok(ids.includes(id), id)
  }
  for (const mode of ['system', 'light', 'dark']) assert.ok(page.includes(`data-mode="${mode}"`))
  for (const view of ['atlas', 'index']) assert.ok(page.includes(`data-view="${view}"`))
})

test('所有本地资源和日夜纹理在构建产物中可用', async () => {
  const assets = new Set(['share.jpg'])
  for (const [, path] of page.matchAll(/(?:src|href)="([^"#]+)"/g)) {
    if (!path.includes(':')) assets.add(path)
  }
  for (const [, path] of (css + page).matchAll(/url\(([^)]+)\)/g)) assets.add(path)
  for (const theme of ['light', 'dark']) {
    for (const name of ['sky', 'planet', 'planet-small', ...projects.map(p => p.art)]) {
      assert.ok(assets.has(`images/${theme}/${name}.webp`), name)
    }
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
