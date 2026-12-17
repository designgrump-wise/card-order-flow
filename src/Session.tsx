import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import { useRouteNavigation } from '../context/RouteNavigation'
import { accountCards, initialState, reducer, type Action, type Sheet, type State } from './model.js'

function useSessionData() {
  const [state, setState] = useState(() => initialState(new URLSearchParams(location.search).get('profile') === 'existing'))
  const dispatch = useCallback((action: Action) => setState(previous => reducer(previous, action)), [])
  const cards = useMemo(() => accountCards(state.cards), [state.cards])
  return useMemo(() => ({ state, setState, dispatch, cards }), [state, dispatch, cards])
}

const Session = createContext<ReturnType<typeof useSessionData> | null>(null)

export function CardSession({ children }: { children: ReactNode }) {
  const data = useSessionData()
  return <Session.Provider value={data}>{children}</Session.Provider>
}

export function useSessionCards() {
  return useContext(Session)?.cards
}

export function useOrder() {
  const data = useContext(Session)
  const routes = useRouteNavigation()
  if (!data) throw Error('Missing card session')
  const { dispatch, state } = data

  const show = useCallback((name: Sheet, id?: string) => {
    const index = state.cards.findIndex(card => card.id === id)
    if (index !== -1) dispatch({ type: 'focus', index })
    dispatch({ type: 'sheet', name })
  }, [dispatch, state.cards])

  const start = useCallback((page: 'design' | 'digital', replace?: string) => {
    dispatch({ type: 'start', page, replace })
    routes?.navigate('card-types')
  }, [dispatch, routes])

  const launch = useCallback(() => {
    if (state.cards.length) show('actions')
    else start('design')
  }, [show, start, state.cards.length])

  return { ...data, show, start, launch }
}
