import { useEffect, useLayoutEffect, useReducer, useRef, useState, type Dispatch } from 'react'
import { Button, CardContainer, Field, Input, List, ListItem } from '@transferwise/components'
import { CardWise, ChevronDown, Limit } from '@transferwise/icons'
import { Illustration } from '@wise/art'
import { BottomSheet } from '../components/BottomSheet'
import { CardThumbnail } from '../components/CardThumbnail'
import { FlowHeader, GlassLabelPill } from '../components/FlowHeader'
import { FooterBar } from '../components/FooterBar'
import { GlassSwitch } from '../components/GlassSwitch'
import { KeyValueRow } from '../components/KeyValueRow'
import { OptionRow } from '../components/OptionRow'
import { SheetSelect } from '../components/SheetSelect'
import { StepStack } from '../components/StepStack'
import { SuccessScreen } from '../components/success/SuccessScreen'
import { useFlowStepBack } from '../navigation/flowBack'
import { CardPromotionPill, DesignDots, DesignSwatches, TiltedCards } from '../pages/cards/order/CardOrderPages'
import type { ArtStyle } from '../pages/cards/order/CardArt'
import { EditDetailsSheet, MonthlyLimit } from './Fields'
import { useOrder } from './Session'
import {
  accounts, cardImage, colours, orderEntry, physical, reducer, shipping, total, validLimit,
  type Action, type Card, type Draft, type State,
} from './model.js'
import './Order.css'

const money = (pence: number) => '£' + (pence / 100).toFixed(2)
const physicalArt = physical.map(({ name, art }) => ({
  name, image: cardImage(art), cardStyle: 'PERSONAL_GREEN_WISE_2023' as const,
}))
const swatches: ArtStyle[] = [
  'PERSONAL_DIGITAL_GREEN', 'DIGITAL_CARD_2023', 'BUSINESS_DIGITAL_ORANGE', 'PERSONAL_DIGITAL_BLUE', 'PERSONAL_DIGITAL_FIRE',
]
const images = colours.map(([, art]) => cardImage(art))
const labels = colours.map(([label]) => label)
type Props = { draft: Draft; dispatch: Dispatch<Action> }

function Design({ draft, dispatch }: Props) {
  const selected = physical[draft.design]
  return (
    <>
      <TiltedCards cards={physicalArt} selected={draft.design}
        onSelect={design => dispatch({ type: 'edit', values: { design } })} />
      <DesignDots count={physical.length} selected={draft.design} />
      <section className="card-order__promo" aria-live="polite">
        <h1 className="np-text-title-subsection card-order__promo-title">{selected.name}</h1>
        <p className="np-text-body-default card-order__promo-subtitle">{selected.description}</p>
        <CardPromotionPill text={money(selected.price)} />
      </section>
    </>
  )
}

function Digital({ draft, dispatch }: Props) {
  const edit = (values: Partial<Draft>) => dispatch({ type: 'edit', values })
  return (
    <>
      <TiltedCards cards={[{ cardStyle: swatches[draft.colour], image: images[draft.colour] }]}
        selected={0} onSelect={() => {}} />
      <section className="card-order__promo card-order__promo--swatches">
        <h1 className="np-text-title-subsection card-order__promo-title">Digital card</h1>
        <DesignSwatches swatches={swatches} images={images} labels={labels} selected={draft.colour}
          setSelected={colour => edit({ colour })} />
      </section>
      <div className="order-fields">
        <Field label="Card name">
          <Input type="text" maxLength={28} value={draft.label} onChange={e => edit({ label: e.target.value })} />
        </Field>
        <List>
          <OptionRow title="Card limit" subtitle="Set a spend limit"
            media={<ListItem.AvatarView size={24}><Limit /></ListItem.AvatarView>}
            control={<GlassSwitch aria-label="Card limit" checked={draft.limited}
              onClick={() => edit({ limited: !draft.limited })} />} />
        </List>
        {draft.limited && <MonthlyLimit amount={draft.amount} change={amount => edit({ amount })} />}
        {draft.limited && draft.amount && !validLimit(draft.amount) &&
          <p role="alert" className="np-text-body-default">Enter a positive amount with up to 2 decimal places.</p>}
      </div>
    </>
  )
}

function Delivery({ draft, dispatch }: Props) {
  const edit = (name: 'name' | 'address') => ({ label: 'Edit', onClick: () => dispatch({ type: 'sheet', name }) })
  return (
    <div className="order-fields">
      <h1 className="np-text-title-screen">Where shall we send your card?</h1>
      <CardContainer spotlight="active" className="order-card order-card--delivery">
        <KeyValueRow label="Name on your card" value={draft.name} action={edit('name')} />
        <KeyValueRow label="Delivery address" value={[draft.street, draft.town, draft.postcode].join(', ')} action={edit('address')} />
        <SheetSelect<string> variant="sheet" name="delivery" label="Delivery method"
          options={shipping.map(({ name, price }, index) => ({
            title: name + ' · ' + (price ? money(price) : 'Free'), value: String(index),
          }))}
          value={String(draft.shipping)}
          onChange={value => dispatch({ type: 'edit', values: { shipping: Number(value) } })} />
      </CardContainer>
    </div>
  )
}

function Review({ draft }: { draft: Draft }) {
  const design = physical[draft.design]
  const method = shipping[draft.shipping]
  return (
    <div className="order-fields order-fields--review">
      <h1 className="np-text-title-screen">Review</h1>
      <CardContainer className="order-card">
        <List>
          <ListItem title={design.name} subtitle={draft.replacing ? 'Replacement physical card' : 'Physical card'}
            media={<CardThumbnail image={cardImage(design.art)} />} />
        </List>
        <KeyValueRow label="Name on your card" value={draft.name} />
        <KeyValueRow label="Delivery address" value={[draft.street, draft.town, draft.postcode].join(', ')} />
        <div className="order-fields">
          <KeyValueRow layout="inline" strongValue label="Spending from" value={accounts[draft.source]} />
          <KeyValueRow layout="inline" strongValue label="Physical card" value={money(design.price)} />
          <KeyValueRow layout="inline" strongValue label={method.name} value={method.price ? money(method.price) : 'Free'} />
          <KeyValueRow layout="inline" sum label="Total" value={money(total(draft))} />
        </div>
      </CardContainer>
    </div>
  )
}

function OrderSheet({ state, dispatch }: { state: State; dispatch: Dispatch<Action> }) {
  const { sheet, draft } = state
  const save = (values: Partial<Draft>) => dispatch({ type: 'edit', values, done: true })
  return (
    <>
      <EditDetailsSheet field={sheet === 'name' || sheet === 'address' ? sheet : null}
        nameTitle="Name on your card" draft={draft} save={save} onClose={() => dispatch({ type: 'dismiss' })} />
      <BottomSheet open={sheet === 'source' && !draft.replacing} onClose={() => dispatch({ type: 'dismiss' })}
        title="Spending from">
        <div className="order-sheet-body">
          <List>
            {accounts.map((account, source) => (
              <OptionRow key={account} title={account}
                media={<ListItem.AvatarView size={24}><CardWise /></ListItem.AvatarView>}
                control={<ListItem.Radio name="source" checked={draft.source === source} value={String(source)}
                  onChange={() => save({ source })} />} />
            ))}
          </List>
        </div>
      </BottomSheet>
    </>
  )
}

function WalletPreview({ card, open, onClose, onAdd }: {
  card: Card
  open: boolean
  onClose: () => void
  onAdd: () => void
}) {
  return (
    <BottomSheet open={open} onClose={onClose} title="Add to Apple Wallet">
      <div className="order-sheet-body order-fields">
        <List>
          <ListItem title={card.label || (card.physical ? 'Physical card' : 'Digital card')}
            subtitle={'•••• ' + card.id} media={<CardThumbnail image={cardImage(card.art)} />} />
        </List>
        <p className="np-text-body-large">This demo won’t change the cards in your Apple Wallet.</p>
        <Button v2 size="lg" priority="primary" block onClick={onAdd}>Add card</Button>
      </div>
    </BottomSheet>
  )
}

export function OrderFlow({ initialStep, onClose, openTab }: {
  initialStep?: string
  onClose: () => void
  openTab: (tab: string) => void
}) {
  const { state: session, dispatch: dispatchSession, setState: setSession } = useOrder()
  // The draft lives inside this presentation. Abandoning an order cannot edit the account.
  const [state, dispatch] = useReducer(reducer, session, input => orderEntry(input, initialStep))
  const [walletOpen, setWalletOpen] = useState(false)
  const closing = useRef(false)
  useLayoutEffect(() => {
    dispatchSession({ type: 'tab', page: 'cards' })
  }, [dispatchSession])
  const { page, draft } = state
  const design = page === 'design'
  const digital = page === 'digital'
  const review = page === 'review'
  const success = page === 'success'
  // Commit on success so leaving the confirmation can never undo or resubmit the order.
  useLayoutEffect(() => {
    if (success) setSession(state)
  }, [success, state, setSession])

  const complete = (type: 'back' | 'addToWallet') => {
    if (closing.current || !success) return
    closing.current = true
    setWalletOpen(false)
    const result = reducer(state, { type })
    setSession(result)
    openTab(result.page === 'home' ? 'Home' : 'Cards')
    onClose()
  }
  const root = design || (digital && !draft.fromPhysical)
  const canFinish = !digital || !draft.limited || validLimit(draft.amount)
  const back = () => {
    if (closing.current) return
    if (walletOpen) return setWalletOpen(false)
    if (success) return complete('back')
    if (state.sheet || !root) dispatch({ type: 'back' })
    else onClose()
  }
  useFlowStepBack(() => {
    if (!state.sheet && root) return false
    back()
    return true
  })
  useEffect(() => {
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !document.querySelector('[role="dialog"]')) back()
    }
    document.addEventListener('keydown', escape)
    return () => document.removeEventListener('keydown', escape)
  })
  const next = () => {
    if (closing.current || !canFinish) return
    if (design || page === 'delivery') {
      dispatch({ type: 'step', page: design ? 'delivery' : 'review' })
      return
    }
    dispatch({ type: 'finish' })
  }
  const digitalOrder = digital || (success && !state.cards[0].physical)
  const confirmation = (review || digital || success) ? {
    stepKey: 'success',
    node: (
      <SuccessScreen
        illustration="check-mark"
        staticIllustration={<Illustration name="check-mark" size="large" disablePadding className="order-success__check" />}
        title={digitalOrder ? 'Your digital card is ready' : draft.replacing ? 'Replacement card ordered' : 'Physical card ordered'}
        body={digitalOrder
          ? 'Pay online now, or add your card to Apple Wallet to pay in shops.'
          : 'Add your new card to Apple Wallet to start spending before it arrives.'}
        actions={(
          <>
            <Button v2 size="lg" priority="primary" block onClick={() => setWalletOpen(true)}>Add to Apple Wallet</Button>
            <Button v2 size="md" priority="secondary" onClick={() => complete('back')}>Back to home</Button>
          </>
        )}
      />
    ),
  } : undefined
  const trailing = review
    ? <GlassLabelPill label="Edit card" onClick={() => dispatch({ type: 'step', page: 'design', motion: 'pop' })} />
    : (design || digital) && !draft.replacing
      ? <GlassLabelPill label={accounts[draft.source]} icon={<ChevronDown size={16} />}
          ariaLabel={'Spending from ' + accounts[draft.source]} onClick={() => dispatch({ type: 'sheet', name: 'source' })} />
      : undefined

  return (
    <>
      <StepStack stepKey={page} motion={state.stepMotion} className="order-flow" success={confirmation}>
        <div className="card-order footer-page">
          <FlowHeader onBack={root ? undefined : back} onClose={back} trailing={trailing} />
          <main className={'card-order__scroll' + (design || digital ? ' card-order__scroll--design' : '')}>
            {design && <Design draft={draft} dispatch={dispatch} />}
            {digital && <Digital draft={draft} dispatch={dispatch} />}
            {page === 'delivery' && <Delivery draft={draft} dispatch={dispatch} />}
            {review && <Review draft={draft} />}
          </main>
          <FooterBar>
            <Button v2 size="lg" priority="primary" block disabled={!canFinish} onClick={next}>
              {review ? 'Pay ' + money(total(draft)) + ' and order card' :
                design ? 'Choose ' + physical[draft.design].name.toLowerCase() : 'Continue'}
            </Button>
            {design && !draft.replacing &&
              <Button v2 size="lg" block priority="secondary-neutral" onClick={() => dispatch({ type: 'skip' })}>
                I don’t want a physical card
              </Button>}
          </FooterBar>
        </div>
      </StepStack>
      {success
        ? <WalletPreview card={state.cards[0]} open={walletOpen} onClose={() => setWalletOpen(false)} onAdd={() => complete('addToWallet')} />
        : <OrderSheet state={state} dispatch={dispatch} />}
    </>
  )
}
