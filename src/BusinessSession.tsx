import { createContext, useContext, useLayoutEffect, useMemo, useState, type ReactNode } from 'react'
import { useDataset } from '../context/Dataset'
import { usePrototypeNames } from '../context/PrototypeNames'
import {
  asAccountCard, businessProfile, changeCards, nextHolder, pendingFor, person, readOrders, storageKey, visibleTo,
  type Change, type Viewer,
} from './business'

export function initialViewer(dataset: string): Viewer {
  const params = new URLSearchParams(location.search)
  if (params.get('role') !== 'cardholder') return 'admin'
  return person(params.get('holder'))?.id ?? nextHolder(dataset)
}

function useBusinessData(dataset: string) {
  const [viewer] = useState(() => initialViewer(dataset))
  const [orders, setOrders] = useState(() => readOrders(dataset))
  const [selected, select] = useState<string>()
  const [error, setError] = useState('')
  const visible = useMemo(() => visibleTo(orders, viewer), [orders, viewer])
  const pending = useMemo(() => pendingFor(visible, viewer), [visible, viewer])
  const cards = useMemo(() => {
    if (viewer === 'admin') return undefined
    const ready = visible.filter(card => card.status !== 'pending')
    // View card should land on the card just completed, even for an older order.
    const focus = ready.findIndex(card => card.id === selected)
    if (focus > 0) ready.unshift(...ready.splice(focus, 1))
    return ready.map(asAccountCard)
  }, [viewer, visible, selected])

  function submit(action: Change) {
    // Recheck ownership and state at confirmation, even for a stale gallery frame.
    const current = readOrders(dataset)
    const updated = changeCards(current, viewer, action)
    if (current === updated) {
      setError('This card is no longer available. Close this screen and check Cards.')
      setOrders(current)
      return false
    }
    try {
      sessionStorage.setItem(storageKey(dataset), JSON.stringify(updated))
    } catch {
      setError('Allow site storage for this preview, then try again.')
      return false
    }
    setError('')
    setOrders(updated)
    return true
  }

  return { viewer, visible, cards, pending, selected, select, submit, error }
}

const Business = createContext<ReturnType<typeof useBusinessData> | null>(null)

function DatasetOrders({ dataset, children }: { dataset: string; children: ReactNode }) {
  const data = useBusinessData(dataset)
  return <Business.Provider value={data}>{children}</Business.Provider>
}

export function BusinessSession({ children }: { children: ReactNode }) {
  const { dataset } = useDataset()
  const { setBusinessName } = usePrototypeNames()
  // Seed the preview once. Later edits in Mobile settings still work.
  useLayoutEffect(() => { setBusinessName(businessProfile.company) }, [setBusinessName])
  return <DatasetOrders key={dataset} dataset={dataset}>{children}</DatasetOrders>
}

export function useBusinessCards() {
  return useContext(Business)?.cards
}

export function useBusiness() {
  const business = useContext(Business)
  if (!business) throw Error('Missing business card session')
  return business
}
