// Produce a portable preview. The browser resolves modules locally, even under file://.
import { readFileSync, writeFileSync, mkdirSync, readdirSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { posix as paths, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const src = new URL('../src/', import.meta.url)
const read = file => readFileSync(new URL(file, src), 'utf8')
const url = (file, mime) => 'data:' + mime + ';base64,' + readFileSync(new URL(file, src)).toString('base64')
const data = js => 'data:text/javascript;base64,' + Buffer.from(js).toString('base64')
const resolvePath = (file, ref) => paths.join(paths.dirname(file), ref)

export function build() {
  const imports = {}
  const images = {}
  for (const file of readdirSync(new URL('assets/', src))) {
    if (file.endsWith('.webp')) images[file.slice(0, -5)] = url('assets/' + file, 'image/webp')
  }
  function include(file) {
    const id = 'prototype/' + file
    if (id in imports) return id
    imports[id] = ''
    const source = read(file)
    execFileSync(process.execPath, ['--check', '--input-type=module'], {input:source})
    const js = source.replace(/(from\s+|import\s*)["'](\.\.?\/[^"']+)["']/g,
      (_, prefix, ref) => prefix + JSON.stringify(include(resolvePath(file, ref))))
    imports[id] = data(js)
    return id
  }
  const entry = include('app.js')
  return read('index.html')
    .replace(/<link rel="stylesheet" href="([^"]+)">/g, (_, file) => {
      const css = read(file).replace(/url\(['"]?(assets\/[^)'"]+)['"]?\)/g,
        (_, font) => 'url(' + url(font,'font/woff') + ')')
      return '<style>' + css + '</style>'
    })
    .replace(/<script src="([^"]+)"><\/script>/g, (_,file) => '<script>' + read(file) + '</script>')
    .replace('<script type="module" src="app.js"></script>', () =>
      '<script>window.cardImages=' + JSON.stringify(images) + '</script>\n' +
      '<script type="importmap">' + JSON.stringify({imports}) + '</script>\n' +
      '<script type="module">import "' + entry + '"</script>')
}
if (import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const html = build()
  mkdirSync('dist', { recursive:true })
  writeFileSync('dist/index.html', html)
  console.log('Built dist/index.html (' + (Buffer.byteLength(html)/1048576).toFixed(2) + ' MiB)')
}

