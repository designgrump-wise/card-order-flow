import type { AccountCard } from '../hooks/useAccountRegistry'
import type { StepMotion } from '../components/StepStack'

export const accounts: string[]
export const physical: { name: string; price: number; art: string; description: string }[]
export const colours: [string, string][]
export const shipping: { name: string; price: number }[]
export type Details = { name: string; street: string; town: string; postcode: string }
export const defaultDetails: Details
export type Draft = Details & {
  design: number; source: number; shipping: number; colour: number; label: string
  limited: boolean; amount: string; replacing: string | null; fromPhysical?: boolean
}
export type Card = {
  id: string; physical: boolean; art: string; source: number; name: string
  label?: string; limit?: number | null; delivery?: string | null
  address?: string | null; active?: boolean; frozen?: boolean; inWallet?: boolean
}
export type Sheet = 'actions' | 'replace' | 'limits' | 'activate' | 'details' | 'pin' | 'source' | 'shipping' | 'name' | 'address'
export type State = {
  cards: Card[]; details: Details; index: number; page: 'home' | 'cards' | 'design' | 'digital' | 'delivery' | 'review' | 'success'
  stepMotion: StepMotion; draft: Draft; sheet: Sheet | null
}
export type Action =
  | { type: 'tab'; page: 'home' | 'cards' }
  | { type: 'start'; page: 'design' | 'digital'; replace?: string }
  | { type: 'step'; page: 'design' | 'delivery' | 'review'; motion?: StepMotion }
  | { type: 'back' | 'finish' | 'skip' | 'dismiss' | 'addToWallet' }
  | { type: 'sheet'; name: Sheet }
  | { type: 'edit'; values: Partial<Draft>; done?: boolean }
  | { type: 'updateCard'; values: Partial<Card> }
  | { type: 'focus'; index: number }
export function initialState(existing?: boolean): State
export function reducer(state: State, action: Action): State
export function orderEntry(state: State, initialStep?: string): State
export function total(draft: Draft): number
export function validLimit(amount: string): boolean
export function cardImage(art: string): string
export function accountCards(cards: Card[]): AccountCard[]
