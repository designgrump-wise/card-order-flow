import test from 'node:test'
import assert from 'node:assert/strict'
import { Script } from 'node:vm'
import { build } from '../scripts/build.mjs'

test('The portable preview includes the complete module graph, local art and fonts',()=>{
  const html=build()
  assert.doesNotMatch(html,/<script [^>]*src=|<link rel="stylesheet"/)
  assert.equal((html.match(/data:font\/woff;base64/g)||[]).length,2)
  const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)]
  assert.equal(scripts.length,3)
  for (const script of scripts) new Script(script[1])
  const manifest=JSON.parse(html.match(/<script type="importmap">(.*?)<\/script>/)[1])
  assert.ok(manifest.imports['prototype/app.js'])
  assert.ok(manifest.imports['prototype/base/mobile.js'])
  const art=JSON.parse(scripts[2][1].slice('window.cardImages='.length))
  for (const name of ['physical','green','blue','yellow','fire','turquoise','pink-blue','medium-physical','medium-turquoise','card-visa-white']) {
    assert.match(art[name],/^data:image\/webp;base64,UklGR/)
  }
})

