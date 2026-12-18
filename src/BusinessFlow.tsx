import { useRef, useState } from 'react'
import { Button, CardContainer, Field, Input, List, ListItem } from '@transferwise/components'
import { Illustration } from '@wise/art'
import { BottomSheet } from '../components/BottomSheet'
import { CardThumbnail } from '../components/CardThumbnail'
import { FlowHeader } from '../components/FlowHeader'
import { FooterBar } from '../components/FooterBar'
import { KeyValueRow } from '../components/KeyValueRow'
import { StepStack, type StepMotion } from '../components/StepStack'
import { SuccessHeader, SuccessScreen } from '../components/success/SuccessScreen'
import { usePrototypeNames } from '../context/PrototypeNames'
import { useFlowStepBack } from '../navigation/flowBack'
import { CardOrderFlow } from '../pages/cards/order/CardOrderFlow'
import { CardPromotionPill, DesignDots, TiltedCards } from '../pages/cards/order/CardOrderPages'
import { useBusiness } from './BusinessSession'
import { SetupSummary } from './BusinessCards'
import { CardControls, CardSetup, ChooseHolder, DeliveryOptions } from './BusinessSetup'
import { EditDetailsSheet } from './Fields'
import type { Details } from './model.js'
import { designs, enabled, person, ready, setupFor, type Assignment, type Setup } from './business'
import './Order.css'

type Props = {
  initialStep?: string
  onClose: () => void
  openTab: (tab: string) => void
  showTeam: () => void
}

export function BusinessFlow(props: Props) {
  const { viewer, pending, selected } = useBusiness()
  // Snapshot this assignment. Activation removes it from pending immediately,
  // but the success screen still belongs to this card, even with several waiting.
  const [card] = useState(() => pending.find(item => item.id === selected) ?? pending[0])
  const [self, setSelf] = useState(false)
  if (viewer !== 'admin') {
    if (card && card.holder === viewer) return <Wizard {...props} card={card} />
    return <div className="card-order footer-page">
      <FlowHeader onClose={props.onClose} />
      <main className="card-order__scroll">
        <h1 className="np-text-title-screen">No cards to set up</h1>
        <p className="np-text-body-large">When an admin orders a card for you, you’ll see it on Home.</p>
      </main>
    </div>
  }
  if (self || (props.initialStep && props.initialStep !== 'card-types')) {
    return <CardOrderFlow accountType="business" initialStep={props.initialStep}
      onClose={self ? () => setSelf(false) : props.onClose} openTab={props.openTab} />
  }
  return <Wizard {...props} self={() => setSelf(true)} />
}

type Page = 'choose' | 'setup' | 'controls' | 'delivery' | 'intro' | 'design' | 'pin' | 'review' | 'success'

function Wizard({ card, self, onClose, openTab, showTeam }: Props & { card?: Assignment; self?: () => void }) {
  const { submit, error } = useBusiness()
  const { consumerName } = usePrototypeNames()
  const [draft, setDraft] = useState(() => setupFor('duane'))
  const setup = card ?? draft
  const edit = (changes: Partial<Setup>) => setDraft(previous => ({ ...previous, ...changes }))
  const physical = setup.kind === 'physical'
  const recipient = person(setup.holder)!.name
  const [design, setDesign] = useState(card?.design ?? 0)
  const [pin, setPin] = useState('')
  const [delivery, setDelivery] = useState<Details>(() => ({ ...setup.address, name: recipient }))
  const details = card ? delivery : { ...setup.address, name: recipient }
  const [sheet, setSheet] = useState<'address' | 'name' | 'wallet' | null>(null)
  const [motion, setMotion] = useState<StepMotion>('none')
  const [page, setPage] = useState<Page>(() => !card ? 'choose' :
    physical ? 'intro' : card.kind === 'digital' ? 'design' : 'review')
  const confirmed = useRef(false)
  const closing = useRef(false)
  const pages: Page[] = card
    ? physical ? ['intro', 'design', 'pin', 'review'] : card.kind === 'digital' ? ['design', 'review'] : ['review']
    : physical ? ['choose', 'setup', 'controls', 'delivery', 'review'] : ['choose', 'setup', 'controls', 'review']
  const index = pages.indexOf(page)
  const review = page === 'review'
  const success = page === 'success'
  const valid = (page !== 'setup' || !physical || setup.allowed.length > 0) &&
    (page !== 'controls' || ready(setup)) && (page !== 'pin' || pin.length === 4)
  const wallet = !!card && enabled(card, 'wallet')

  function go(next: Page, direction: StepMotion = 'push') {
    setMotion(direction)
    setPage(next)
  }
  function finish(tab: 'Home' | 'Cards') {
    if (closing.current) return
    closing.current = true
    if (card) openTab(tab)
    else showTeam()
    onClose()
  }
  function back() {
    if (sheet) return setSheet(null)
    if (success) return finish('Home')
    if (index > 0) go(pages[index - 1], 'pop')
    else onClose()
  }
  useFlowStepBack(() => {
    if (!sheet && index === 0) return false
    back()
    return true
  })
  function next() {
    if (!valid || confirmed.current || closing.current) return
    if (!review) return go(pages[index + 1])
    if (!submit(card
      ? { type: 'activate', id: card.id, design, pinSet: pin.length === 4, delivery: physical ? details : undefined }
      : { type: 'issue', setup, admin: consumerName })) return
    confirmed.current = true
    setPin('')
    go('success')
  }

  const confirmation = review || success ? {
    stepKey: 'success',
    node: <><SuccessScreen accountType="business" illustration="check-mark"
      staticIllustration={<Illustration name="check-mark" size="large" disablePadding className="order-success__check" />}
      title={!card ? 'Almost done' : physical ? 'Your card’s on its way' : 'Your card’s ready'}
      body={!card ? (physical
        ? recipient + ' needs to choose a design, set a PIN and confirm delivery before we send the card.'
        : recipient + ' can now activate the card from Home.')
        : physical ? 'We’ll send your card to ' + details.street + ', ' + details.town + ', ' + details.postcode + '.'
        : 'You can start spending with your ' + card.kind + ' card now.'}
      actions={!card ? <Button v2 size="lg" priority="primary" block onClick={() => finish('Cards')}>Done</Button> : <>
        <Button v2 size="lg" priority="primary" block onClick={() => finish('Cards')}>{wallet ? 'Continue' : 'View card'}</Button>
        {wallet ? <Button v2 size="lg" priority="secondary-neutral" block onClick={() => setSheet('wallet')}>Add to Apple Wallet</Button>
          : <Button v2 size="md" priority="secondary" onClick={() => finish('Home')}>Back home</Button>}
      </>} />
      <SuccessHeader onDone={() => finish('Home')} /></>,
  } : undefined

  return (
    <>
      <StepStack stepKey={page} motion={motion} className="order-flow" success={confirmation}>
        <div className="card-order footer-page">
          <FlowHeader onClose={back} onBack={index > 0 ? back : undefined} />
          <main className="card-order__scroll">
            <div className={`order-fields order-fields--${page}`}>
              {page === 'choose' && self && <ChooseHolder self={self} choose={holder => {
                edit({ holder })
                go('setup')
              }} />}
              {page === 'setup' && <CardSetup setup={setup} edit={edit} />}
              {page === 'controls' && <CardControls setup={setup} edit={edit} />}
              {page === 'delivery' && <DeliveryOptions setup={setup} edit={edit} changeAddress={() => setSheet('address')} />}
              {page === 'intro' && <PhysicalIntro />}
              {page === 'design' && card && <Design card={card} selected={design} choose={setDesign} />}
              {page === 'pin' && <>
                <h1 className="np-text-title-screen">Set a 4-digit PIN for your card</h1>
                <Field label="Demo PIN">
                  <Input type="password" inputMode="numeric" maxLength={4} autoComplete="off" value={pin}
                    onChange={event => setPin(event.target.value.replace(/\D/g, '').slice(0, 4))} />
                </Field>
                <p className="np-text-body-default">Use a made-up PIN for this preview.</p>
              </>}
              {review && <>
                <h1 className="np-text-title-screen">Review the card</h1>
                {(!card || setup.kind !== 'subscription') && <div>
                  {!card ? <KeyValueRow label="Cardholder" value={recipient}
                    action={{ label: 'Edit', onClick: () => go('choose', 'pop') }} /> :
                    <KeyValueRow label="Design" value={designs[setup.kind][design].name}
                      action={{ label: 'Edit', onClick: () => go('design', 'pop') }} />}
                  {physical && card && <>
                    <KeyValueRow label="Name on card" value={details.name}
                      action={{ label: 'Edit', onClick: () => setSheet('name') }} />
                    <KeyValueRow label="PIN" value="••••" action={{ label: 'Edit', onClick: () => go('pin', 'pop') }} />
                  </>}
                </div>}
                {physical && <CardContainer className="order-card">
                  <KeyValueRow label="Delivery details" value={[details.street, details.town, details.postcode].join(', ')}
                    action={{ label: 'Edit', onClick: () => card ? setSheet('address') : go('delivery', 'pop') }} />
                  <KeyValueRow label="Delivery method" value={setup.delivery === 'Express' ? 'Express · 4.99 GBP' : 'Standard post · Free'} />
                  <KeyValueRow label={card ? 'Card price' : 'Available designs'} value={card ? designs.physical[design].fee :
                    setup.allowed.map(i => designs.physical[i].name + ' · ' + designs.physical[i].fee).join(', ')} />
                </CardContainer>}
                <SetupSummary setup={setup} edit={card ? undefined : () => go('setup', 'pop')} />
                {error && <p className="np-text-body-default" role="alert">{error}</p>}
              </>}
            </div>
          </main>
          {page !== 'choose' && <FooterBar>
            <Button v2 size="lg" priority="primary" block disabled={!valid} onClick={next}>
              {!review ? 'Continue' : !card ? 'Order card' : physical ? 'Confirm delivery' : 'Activate card'}
            </Button>
          </FooterBar>}
        </div>
      </StepStack>
      <EditDetailsSheet field={sheet === 'name' || sheet === 'address' ? sheet : null}
        nameTitle="Name on card" draft={details} onClose={() => setSheet(null)}
        save={values => {
          const merged = { ...details, ...values }
          if (card) setDelivery(merged)
          else edit({ address: { street: merged.street, town: merged.town, postcode: merged.postcode } })
          setSheet(null)
        }} />
      <BottomSheet open={sheet === 'wallet'} onClose={() => setSheet(null)} title="Add to Apple Wallet">
        <div className="order-sheet-body order-fields">
          {sheet === 'wallet' && card && <>
            <p className="np-text-body-large">This preview won’t change your Apple Wallet.</p>
            <Button v2 size="lg" priority="primary" block onClick={() => {
              if (submit({ type: 'wallet', id: card.id })) { setSheet(null); finish('Cards') }
            }}>Add card</Button>
            {error && <p role="alert">{error}</p>}
          </>}
        </div>
      </BottomSheet>
    </>
  )
}

function PhysicalIntro() {
  return <>
    <h1 className="np-text-title-screen">Set up your card</h1>
    <p className="np-text-body-large">We need a few details before we can send your card.</p>
    <CardContainer spotlight="active" className="order-card order-card--list">
      <List>
        <ListItem title="Choose your card design" />
        <ListItem title="Set your PIN" />
        <ListItem title="Confirm your name and delivery address" />
      </List>
    </CardContainer>
  </>
}

function Design({ card, selected, choose }: { card: Assignment; selected: number; choose: (i: number) => void }) {
  const physical = card.kind === 'physical'
  const indices = physical ? card.allowed : designs.digital.map((_, i) => i)
  const options = indices.map(i => ({
    ...designs[card.kind][i],
    cardStyle: physical ? 'BUSINESS_GREEN_WISE_2023' as const : 'BUSINESS_DIGITAL_CARD_2023' as const,
  }))
  const index = indices.indexOf(selected)
  return <>
    <h1 className="np-text-title-screen">Choose a design</h1>
    <TiltedCards cards={options} selected={index} onSelect={i => choose(indices[i])} />
    {indices.length > 1 && <DesignDots selected={index} count={indices.length} />}
    <section className="card-order__promo" aria-live="polite">
      <h2 className="np-text-title-subsection card-order__promo-title">{options[index].name}</h2>
      {physical && <CardPromotionPill text={designs.physical[selected].fee} />}
    </section>
  </>
}
