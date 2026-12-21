import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import { watch } from 'node:fs'
import { resolve, sep } from 'node:path'

const types = {
  html: 'text/html; charset=utf-8',
  js: 'text/javascript',
  css: 'text/css',
  svg: 'image/svg+xml',
  webp: 'image/webp',
  png: 'image/png',
  jpg: 'image/jpeg',
  txt: 'text/plain',
  xml: 'application/xml',
}
function build() {
  execFileSync(process.execPath, ['scripts/build.js'], { stdio: 'inherit' })
}
build()
for (const directory of ['public', 'src']) {
  watch(directory, { recursive: true }, () => {
    try {
      build()
    } catch {
      console.error('构建失败，保存后重试')
    }
  })
}
const port = Number(process.env.PORT || 3000)
createServer(async (request, response) => {
  try {
    const { pathname } = new URL(request.url, 'http://localhost')
    const file = resolve('dist', pathname === '/' ? 'index.html' : pathname.slice(1))
    if (!file.startsWith(resolve('dist') + sep)) throw Error()
    const data = await readFile(file)
    response.writeHead(200, {
      'Content-Type': types[file.split('.').pop()] ?? 'application/octet-stream',
      'Cache-Control': 'no-cache',
    })
    response.end(data)
  } catch {
    response.writeHead(404).end()
  }
}).listen(port, '127.0.0.1', () => console.log(`http://127.0.0.1:${port}`))
