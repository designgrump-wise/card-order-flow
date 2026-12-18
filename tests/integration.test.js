import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { accountCards, accounts, cardImage, colours, initialState, orderEntry, physical, reducer } from '../src/model.js'

test('direct digital and physical links land on the intended form', () => {
  const session = initialState(true)
  assert.equal(orderEntry(session, 'card-type-digital').page, 'digital')
  assert.equal(orderEntry(session, 'card-type-physical').page, 'design')
  assert.equal(orderEntry(session, 'card-types').page, 'design')
  const digital = reducer(session, { type: 'start', page: 'digital' })
  assert.equal(orderEntry(digital), digital)
})

test('the Mobile overlay preserves the replacement request and the account lock', () => {
  const session = initialState(true)
  const entry = orderEntry(reducer(session, { type: 'start', page: 'design', replace: '7215' }))
  const changed = reducer(entry, { type: 'edit', values: { source: 0, design: 0 } })
  const result = reducer(reducer(changed, { type: 'step', page: 'review' }), { type: 'finish' })
  const cards = accountCards(result.cards)
  assert.equal(cards.length, 2)
  assert.equal(cards[0].accountSubPageType, 'joint-account')
  assert.equal(cards[0].accountNameKey, accounts[3])
  assert.equal(cards[0].image, cardImage(physical[0].art))
  assert.equal(cards[1].lastFour, '1304')
  assert.deepEqual(session, initialState(true))
})

test('the new card is immediately visible to the Home and Cards hooks', () => {
  const blank = initialState(false)
  assert.deepEqual(accountCards(blank.cards), [])
  for (const [colour, [, art]] of colours.entries()) {
    const edit = reducer(orderEntry(blank, 'card-type-digital'), { type: 'edit', values: { colour } })
    const [card] = accountCards(reducer(edit, { type: 'finish' }).cards)
    assert.equal(card.image, cardImage(art))
    assert.equal(card.accountNameKey, 'home.currentAccount')
    assert.equal(card.type, 'digital')
    assert.equal(card.needsActivation, false)
  }
})

test('the preloaded confirmation passes a valid art name to cached Mobile versions', () => {
  // During a git pull the running dev server reloads OrderFlow before the template patch.
  // The original SuccessScreen passes illustration straight to the 3D model lookup.
  const flow = readFileSync(new URL('../src/OrderFlow.tsx', import.meta.url), 'utf8')
  assert.match(flow, /<SuccessScreen\b[^>]*\billustration="check-mark"/)
})

test('the ordering feature composes Mobile and Neptune controls without copies or local token definitions', () => {
  const src = new URL('../src/', import.meta.url)
  const code = readdirSync(src).filter(file => file.endsWith('.tsx')).map(name => readFileSync(new URL(name, src), 'utf8')).join('\n')
  assert.doesNotMatch(code, /<(button|input|select|textarea|svg|img)\b|lucide|\.\/base\/mobile/)
  for (const component of ['StepStack', 'FlowHeader', 'BottomSheet', 'FooterBar', 'CardThumbnail', 'GlassSwitch', 'KeyValueRow', 'SheetSelect', 'OptionRow']) {
    assert.match(code, new RegExp('from .\\.\\./components/' + component))
  }
  assert.match(code, /from '@transferwise\/components'/)
  assert.match(code, /from '@transferwise\/icons'/)
  assert.match(code, /from '\.\.\/components\/success\/SuccessScreen'/)
  assert.match(code, /from '@wise\/art'/)
  assert.doesNotMatch(readFileSync(new URL('Order.css', src), 'utf8'), /@font-face|#[a-f\d]{3,8}\b|--[\w-]+\s*:|!important|\.wds-/i)
})
