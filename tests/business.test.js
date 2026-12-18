import test from 'node:test'
import assert from 'node:assert/strict'
import {
  asAccountCard, businessProfile, changeCards, choosePurpose, enabled, nextHolder, pendingFor,
  purposeFor, purposes, readOrders, spendingSources,
  ready, setupFor, storageKey, visibleTo,
} from '../src/business.ts'

const issue = (cards, holder, changes = {}) => changeCards(cards, 'admin', {
  type: 'issue', admin: businessProfile.admin, setup: { ...setupFor(holder), ...changes },
})
const activate = (id, design = 0, pinSet = false) => ({ type: 'activate', id, design, pinSet })

test('the business profile and spending choices survive the handoff to the cardholder', () => {
  assert.deepEqual(businessProfile, { admin: 'Todd Hunter', company: 'Shell Corp' })
  assert.deepEqual(spendingSources, ['Current account', 'Design', 'Operations', 'Engineering', 'Leadership'])
  assert.deepEqual(purposes, ['General spending', 'Subscription', 'Online spending', 'Travel', 'Team building', 'Other'])
  for (const source of spendingSources) for (const purpose of purposes) {
    const changes = choosePurpose('physical', purpose)
    const [card] = issue([], 'duane', { ...changes, source, vendor: '1Password' })
    assert.equal(card.kind, purpose === 'Subscription' ? 'subscription' : 'physical')
    const [activated] = changeCards([card], 'duane', activate(card.id, 0, true))
    assert.equal(activated.admin, 'Todd Hunter')
    assert.equal(purposeFor(activated), purpose)
    assert.equal(activated.source, source)
    assert.equal(asAccountCard(activated).accountNameKey, source === 'Current account' ? 'home.currentAccount' : source)
  }
  assert.deepEqual(choosePurpose('subscription', 'Travel'), { kind: 'digital', purpose: 'Travel' })
})

test('only the Admin can provision, only the assigned cardholder can activate, and only once', () => {
  const draft = setupFor('duane')
  const empty = []
  assert.equal(changeCards(empty, 'duane', { type: 'issue', setup: draft, admin: 'Sam' }), empty)
  const cards = issue(empty, 'duane', { label: 'Team lunch', limited: true, amount: '150' })
  const [card] = cards
  assert.equal(card.status, 'pending')
  assert.deepEqual(pendingFor(cards, 'admin'), [])
  assert.deepEqual(visibleTo(cards, 'hal'), [])
  for (const viewer of ['admin', 'hal']) assert.equal(changeCards(cards, viewer, activate(card.id)), cards)
  const active = changeCards(cards, 'duane', activate(card.id, 2))
  assert.equal(active[0].status, 'active')
  assert.equal(active[0].amount, '150')
  assert.equal(active[0].label, 'Team lunch')
  assert.equal(asAccountCard(active[0]).image, '/wise-card-biz-digital-yellow.png')
  assert.deepEqual(pendingFor(active, 'duane'), [])
  assert.equal(changeCards(active, 'duane', activate(card.id)), active)
  assert.equal(card.status, 'pending')
})

test('physical cards require an allowed design and PIN confirmation, and stay distinct from spend-ready cards', () => {
  const cards = issue([], 'hal', { kind: 'physical', allowed: [1], delivery: 'Express' })
  const { id } = cards[0]
  assert.equal(changeCards(cards, 'hal', activate(id, 0, true)), cards)
  assert.equal(changeCards(cards, 'hal', activate(id, 1)), cards)
  const ordered = changeCards(cards, 'hal', activate(id, 1, true))
  assert.equal(ordered[0].status, 'ordered')
  assert.equal(ordered[0].delivery, 'Express')
  assert.equal(asAccountCard(ordered[0]).type, 'physical')
  assert.equal(asAccountCard(ordered[0]).lastFour, id)
  assert.doesNotMatch(JSON.stringify(ordered), /"pin/i)
})

test('only the recipient can activate a physical card after confirming delivery', () => {
  const pending = issue([], 'duane', { kind: 'physical' })
  const action = { type: 'received', id: pending[0].id }
  assert.equal(changeCards(pending, 'duane', action), pending)
  const ordered = changeCards(pending, 'duane', { ...activate(action.id, 0, true),
    delivery: { street: '2 Example Street', town: 'Springfield', postcode: 'FO44 SDF' } })
  assert.equal(ordered[0].address.street, '2 Example Street')
  assert.equal(asAccountCard(ordered[0]).needsActivation, true)
  assert.equal(changeCards(ordered, 'admin', action), ordered)
  assert.equal(changeCards(ordered, 'hal', action), ordered)
  const active = changeCards(ordered, 'duane', action)
  assert.equal(active[0].status, 'active')
  assert.equal(asAccountCard(active[0]).needsActivation, false)
  assert.equal(changeCards(active, 'duane', action), active)
})

test('an invalid order never creates a pending card', () => {
  for (const bad of [{ limited: true, amount: '0' }, { kind: 'subscription', vendor: '  ' },
    { kind: 'subscription', vendor: 'Adobe', subscriptionLimit: '0' },
    { kind: 'physical', allowed: [] }, { kind: 'physical', allowed: [99] }, { holder: 'admin' }]) {
    assert.equal(ready({ ...setupFor('duane'), ...bad }), false)
    assert.deepEqual(issue([], 'duane', bad), [])
  }
})

test('subscription cards keep the vendor, require online payments and cannot use ATMs or a wallet', () => {
  const cards = issue([], 'donald', { kind: 'subscription', vendor: '1Password' })
  const [card] = cards
  assert.equal(enabled(card, 'wallet'), false)
  assert.equal(enabled(card, 'atm'), false)
  assert.equal(enabled(card, 'online'), true)
  assert.equal(changeCards(cards, 'donald', activate(card.id, 1)), cards)
  const active = changeCards(cards, 'donald', activate(card.id))
  assert.equal(active[0].vendor, '1Password')
  assert.equal(active[0].status, 'active')
  assert.equal(changeCards(active, 'donald', { type: 'wallet', id: card.id }), active)
})

test('activating a specific order preserves other pending cards, even for the same cardholder', () => {
  const cards = issue(issue(issue([], 'duane'), 'hal'), 'duane')
  const wallet = { type: 'wallet', id: cards[2].id }
  assert.equal(changeCards(cards, 'duane', wallet), cards)
  const updated = changeCards(cards, 'duane', activate(wallet.id))
  assert.equal(changeCards(updated, 'hal', wallet), updated)
  assert.equal(changeCards(updated, 'duane', wallet)[2].inWallet, true)
  assert.deepEqual(visibleTo(updated, 'admin').map(item => item.status), ['pending', 'pending', 'active'])
  assert.deepEqual(pendingFor(updated, 'duane'), [cards[0]])
  assert.deepEqual(visibleTo(updated, 'hal'), [cards[1]])
})

test('switching business presets scopes the handoff and selects the latest recipient still waiting', t => {
  const values = new Map()
  const original = Object.getOwnPropertyDescriptor(globalThis, 'sessionStorage')
  Object.defineProperty(globalThis, 'sessionStorage', { configurable: true, value: { getItem: key => values.get(key) } })
  t.after(() => {
    if (original) Object.defineProperty(globalThis, 'sessionStorage', original)
    else delete globalThis.sessionStorage
  })
  const orders = issue(issue([], 'hal'), 'kristine')
  values.set(storageKey('power'), JSON.stringify(orders))
  assert.deepEqual(readOrders('power'), orders)
  assert.deepEqual(readOrders('common'), [])
  assert.equal(nextHolder('power'), 'kristine')
  const active = changeCards(orders, 'kristine', activate(orders[0].id))
  values.set(storageKey('power'), JSON.stringify(active))
  assert.equal(nextHolder('power'), 'hal')
  const legacy = { ...orders[0], admin: 'Connor Barry' }
  delete legacy.purpose
  values.set(storageKey('common'), JSON.stringify([legacy]))
  const [restored] = readOrders('common')
  assert.equal(restored.admin, 'Todd Hunter')
  assert.equal(restored.holder, 'kristine')
  assert.equal(purposeFor(restored), 'General spending')
  values.set(storageKey('common'), '{')
  assert.deepEqual(readOrders('common'), [])
})
