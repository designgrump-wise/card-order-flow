import { validLimit, defaultDetails, type Details } from './model.js'

export const businessProfile = { admin: 'Todd Hunter', company: 'Shell Corp' } as const

// The preview identities are the four cardholders in the Figma picker. They
// aren't account types. Every business dataset keeps its own Admin and orders.
export const team = [
  { id: 'duane', name: 'Duane Dibbley' },
  { id: 'donald', name: 'Donald Anderson' },
  { id: 'kristine', name: 'Kristine Kochanski' },
  { id: 'hal', name: 'Hal Emmerich' },
] as const
export type Holder = typeof team[number]['id']
export type Viewer = 'admin' | Holder
export type Kind = 'physical' | 'digital' | 'subscription'
export const purposes = ['General spending', 'Subscription', 'Online spending', 'Travel', 'Team building', 'Other'] as const
export type Purpose = typeof purposes[number]
export const spendingSources = ['Current account', 'Design', 'Operations', 'Engineering', 'Leadership'] as const

export function choosePurpose(kind: Kind, purpose: Purpose): Pick<Setup, 'kind' | 'purpose'> {
  // Only subscriptions require a digital card. Preserve a chosen physical format otherwise.
  return { purpose, kind: purpose === 'Subscription' ? 'subscription' : kind === 'physical' ? 'physical' : 'digital' }
}

export function purposeFor(setup: Setup): Purpose {
  // Older orders in session storage only recorded the format.
  return setup.kind === 'subscription' ? 'Subscription' : setup.purpose ?? 'General spending'
}

export const person = (id: string | null) => team.find(member => member.id === id)
export const typeName = { physical: 'Physical', digital: 'Digital', subscription: 'Subscription' }
export const designs = {
  physical: [
    { name: 'Standard', image: '/wise-card-biz-physical.png', fee: '3 GBP' },
    { name: 'Signature', image: '/wise-card-biz-digital-2023.png', fee: '7 GBP' },
  ],
  digital: [
    { name: 'Signature', image: '/wise-card-biz-digital-2023.png' },
    { name: 'Aqua', image: '/wise-card-biz-digital-aqua.png' },
    { name: 'Gold', image: '/wise-card-biz-digital-yellow.png' },
  ],
  subscription: [{ name: 'Subscription', image: '/wise-card-biz-digital-2023.png' }],
}
export const controlNames = {
  wallet: 'Mobile wallet', atm: 'ATM withdrawals', overseas: 'Overseas payments',
  online: 'Online payments', click: 'Click to Pay', insecure: 'Non-3D Secure payments',
}
export type Control = keyof typeof controlNames
export const controls = Object.keys(controlNames) as Control[]
export type Setup = {
  holder: Holder
  kind: Kind
  purpose: Purpose
  source: string
  label: string
  vendor: string
  frequency: 'Monthly' | 'Yearly'
  subscriptionLimit: string
  address: Omit<Details, 'name'>
  limited: boolean
  amount: string
  allowed: number[]
  switches: Record<Control, boolean>
  delivery: 'Standard post' | 'Express'
}
export type Assignment = Setup & {
  id: string
  admin: string
  status: 'pending' | 'active' | 'ordered'
  design: number
  inWallet: boolean
}

export function setupFor(holder: Holder): Setup {
  const { street, town, postcode } = defaultDetails
  return {
    address: { street, town, postcode }, frequency: 'Monthly', subscriptionLimit: '300',
    holder, kind: 'digital', purpose: 'General spending', source: 'Current account', label: '', vendor: '',
    limited: false, amount: '', allowed: [0], delivery: 'Standard post',
    switches: { wallet: true, atm: true, overseas: true, online: true, click: false, insecure: true },
  }
}

export function locked(kind: Kind, key: Control) {
  return (kind === 'subscription' && (key === 'wallet' || key === 'online')) ||
    (kind !== 'physical' && key === 'atm')
}

export function enabled(setup: Setup, key: Control) {
  if (locked(setup.kind, key)) return key === 'online'
  if ((key === 'click' || key === 'insecure') && !setup.switches.online && setup.kind !== 'subscription') return false
  return setup.switches[key]
}

export function ready(setup: Setup) {
  return !!person(setup.holder) && !!setup.source.trim() &&
    (setup.kind !== 'subscription' || (!!setup.vendor.trim() && validLimit(setup.subscriptionLimit))) &&
    (setup.kind !== 'physical' || (setup.allowed.length > 0 && setup.allowed.every(i => !!designs.physical[i]))) &&
    (setup.kind === 'subscription' || !setup.limited || validLimit(setup.amount))
}

export const pendingFor = (cards: Assignment[], viewer: Viewer) =>
  cards.filter(card => card.holder === viewer && card.status === 'pending')

export const visibleTo = (cards: Assignment[], viewer: Viewer) =>
  viewer === 'admin' ? cards : cards.filter(card => card.holder === viewer)

export type Change =
  | { type: 'issue'; setup: Setup; admin: string }
  | { type: 'activate'; id: string; design: number; pinSet: boolean; delivery?: Details }
  | { type: 'received'; id: string }
  | { type: 'wallet'; id: string }

export function changeCards(cards: Assignment[], viewer: Viewer, action: Change): Assignment[] {
  if (action.type === 'issue') {
    if (viewer !== 'admin' || !ready(action.setup)) return cards
    const setup = action.setup
    const order: Assignment = {
      ...setup, purpose: purposeFor(setup), label: setup.label.trim(),
      vendor: setup.kind === 'subscription' ? setup.vendor.trim() : '',
      amount: setup.limited ? setup.amount : '',
      id: String(4000 + cards.length), admin: action.admin, status: 'pending',
      design: setup.kind === 'physical' ? setup.allowed[0] : 0, inWallet: false,
    }
    return [order, ...cards]
  }

  const card = cards.find(item => item.id === action.id && item.holder === viewer)
  if (!card) return cards
  const update = (changes: Partial<Assignment>) => cards.map(item => item === card ? { ...card, ...changes } : item)
  if (action.type === 'received') {
    return card.kind === 'physical' && card.status === 'ordered' ? update({ status: 'active' }) : cards
  }
  if (action.type === 'wallet') {
    return card.status !== 'pending' && enabled(card, 'wallet') ? update({ inWallet: true }) : cards
  }
  if (card.status !== 'pending' || !designs[card.kind][action.design]) return cards
  const physical = card.kind === 'physical'
  if (physical && (!action.pinSet || !card.allowed.includes(action.design))) return cards
  if (physical && action.delivery) {
    const { street, town, postcode } = action.delivery
    return update({ status: 'ordered', design: action.design, address: { street, town, postcode } })
  }
  return update({ status: physical ? 'ordered' : 'active', design: action.design })
}

export function asAccountCard(card: Assignment) {
  return {
    lastFour: card.id, image: designs[card.kind][card.design].image,
    type: card.kind === 'physical' ? 'physical' as const : 'digital' as const,
    accountNameKey: card.source === 'Current account' ? 'home.currentAccount' : card.source,
    accountSubPageType: card.source === 'Current account' ? 'account' : 'group-account',
    needsActivation: card.status === 'ordered',
    holders: [person(card.holder)!.name],
  }
}

// The phone is a same-origin iframe. The frame and phone share sessionStorage
// in this tab, including across a role change (which recreates the iframe).
export const storageKey = (dataset: string) => 'card-order:team:v2:' + dataset
export function readOrders(dataset: string): Assignment[] {
  try {
    const orders = JSON.parse(sessionStorage.getItem(storageKey(dataset)) || '[]')
    if (!Array.isArray(orders)) return []
    return orders
      .filter(card => person(card?.holder) && designs[card.kind as Kind]?.[card.design] && card.switches)
      // Keep existing orders in this tab when upgrading from Mobile's default profile.
      .map(card => card.admin === 'Connor Barry' ? { ...card, admin: businessProfile.admin } : card)
  } catch {
    return []
  }
}

export function nextHolder(dataset: string) {
  const orders = readOrders(dataset)
  return orders.find(card => card.status === 'pending')?.holder ?? orders[0]?.holder ?? team[0].id
}
