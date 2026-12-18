import { useRef, useState } from 'react'
import { Button, CardContainer, List, ListItem } from '@transferwise/components'
import { CardDetail, CardWise, Dial, House } from '@transferwise/icons'
import { Illustration } from '@wise/art'
import { BottomSheet } from '../components/BottomSheet'
import { CardThumbnail } from '../components/CardThumbnail'
import { FlowHeader } from '../components/FlowHeader'
import { FooterBar } from '../components/FooterBar'
import { StepStack, type StepMotion } from '../components/StepStack'
import { SuccessHeader, SuccessScreen } from '../components/success/SuccessScreen'
import { useFlowStepBack } from '../navigation/flowBack'
import { CardOrderFlow } from '../pages/cards/order/CardOrderFlow'
import { CardPromotionPill, DesignDots, TiltedCards } from '../pages/cards/order/CardOrderPages'
import { useBusiness } from './BusinessSession'
import { SetupSummary } from './BusinessCards'
import { CardPin, PhysicalIntro } from './PhysicalSetup'
import { CardControls, CardSetup, ChooseHolder, DeliveryOptions } from './BusinessSetup'
import { EditDetailsSheet } from './Fields'
import type { Details } from './model.js'
import { businessProfile, designs, enabled, holderName, ready, setupFor, typeName, type Assignment, type Setup } from './business'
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
  if (props.initialStep && props.initialStep !== 'card-types') {
    return <CardOrderFlow accountType="business" initialStep={props.initialStep}
      onClose={props.onClose} openTab={props.openTab} />
  }
  return <Wizard {...props} />
}

type Page = 'choose' | 'setup' | 'controls' | 'delivery' | 'intro' | 'design' | 'pin' | 'review' | 'success'

function Wizard({ card, onClose, openTab, showTeam }: Props & { card?: Assignment }) {
  const { submit, error, selected } = useBusiness()
  const [draft, setDraft] = useState(() => setupFor('admin'))
  const setup = card ?? draft
  const self = setup.holder === 'admin'
  const forTeam = !card && !self
  const physical = setup.kind === 'physical'
  const recipient = holderName(setup.holder)
  const [design, setDesign] = useState(card?.design ?? 0)
  const [pin, setPin] = useState(['', '', '', ''])
  const pinSet = pin.length === 4 && pin.every(digit => /^[0-9]$/.test(digit))
  const [delivery, setDelivery] = useState<Details>(() => ({ ...setup.address, name: recipient }))
  const details = card ? delivery : { ...setup.address, name: self ? delivery.name : recipient }
  function edit(changes: Partial<Setup>) {
    if (changes.kind && changes.kind !== setup.kind) {
      setDesign(0)
      setPin(['', '', '', ''])
    }
    setDraft(previous => ({ ...previous, ...changes }))
  }
  const [sheet, setSheet] = useState<'address' | 'name' | 'wallet' | null>(null)
  const [motion, setMotion] = useState<StepMotion>('none')
  const [page, setPage] = useState<Page>(() => !card ? 'choose' :
    physical ? 'intro' : card.kind === 'digital' ? 'design' : 'review')
  const confirmed = useRef(false)
  const closing = useRef(false)
  const pages: Page[] = []
  if (!card) pages.push('choose', 'setup', 'controls')
  if (card && physical) pages.push('intro')
  if (!forTeam && setup.kind !== 'subscription') pages.push('design')
  if (!forTeam && physical) pages.push('pin')
  if (!card && physical) pages.push('delivery')
  pages.push('review')
  const index = pages.indexOf(page)
  const review = page === 'review'
  const success = page === 'success'
  const valid = (page !== 'setup' || !physical || setup.allowed.length > 0) &&
    (page !== 'controls' || ready(setup, self ? 'self' : 'team')) && (page !== 'pin' || pinSet)
  const wallet = !forTeam && enabled(setup, 'wallet')
  const walletCardId = card?.id ?? selected

  function go(next: Page, direction: StepMotion = 'push') {
    setMotion(direction)
    setPage(next)
  }
  function finish(tab: 'Home' | 'Cards') {
    if (closing.current) return
    closing.current = true
    if (forTeam) showTeam()
    else openTab(tab)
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
    const saved = card
      ? submit({ type: 'activate', id: card.id, design, pinSet, delivery: physical ? details : undefined })
      : self
        ? submit({ type: 'orderSelf', setup, design, pinSet })
        : submit({ type: 'issue', setup, admin: businessProfile.admin })
    if (!saved) return
    confirmed.current = true
    setPin([])
    go('success')
  }

  const confirmation = review || success ? {
    stepKey: 'success',
    node: <><SuccessScreen accountType="business" illustration="check-mark"
      staticIllustration={<Illustration name="check-mark" size="large" disablePadding className="order-success__check" />}
      title={forTeam ? 'Almost done' : physical ? 'Your card’s on its way' : 'Your card’s ready'}
      body={forTeam ? (physical
        ? recipient + ' needs to choose a design, set a PIN and confirm delivery before we send the card.'
        : recipient + ' can now activate the card from Home.')
        : physical ? 'We’ll send your card to ' + details.street + ', ' + details.town + ', ' + details.postcode + '.'
        : 'You can start spending with your ' + setup.kind + ' card now.'}
      actions={forTeam ? <Button v2 size="lg" priority="primary" block onClick={() => finish('Cards')}>Done</Button> : <>
        <Button v2 size="lg" priority="primary" block onClick={() => finish('Cards')}>{wallet ? 'Continue' : 'View card'}</Button>
        {wallet ? <Button v2 size="lg" priority="secondary-neutral" block onClick={() => setSheet('wallet')}>Add to Apple Wallet</Button>
          : <Button v2 size="md" priority="secondary" onClick={() => finish('Home')}>Back home</Button>}
      </>} />
      <SuccessHeader onDone={() => finish('Home')} /></>,
  } : undefined

  return (
    <>
      <StepStack stepKey={page} motion={motion} className="order-flow" success={confirmation}>
        <div className={'card-order footer-page order-page--' + page}>
          <FlowHeader onClose={back} onBack={index > 0 || page === 'intro' ? back : undefined} />
          <main className="card-order__scroll">
            <div className={`order-fields order-fields--${page}`}>
              {page === 'choose' && <ChooseHolder choose={holder => {
                if (holder !== draft.holder) {
                  const fresh = setupFor(holder)
                  setDraft(fresh)
                  setDelivery({ ...fresh.address, name: holderName(holder) })
                  setDesign(0)
                  setPin(['', '', '', ''])
                }
                go('setup')
              }} />}
              {page === 'setup' && <CardSetup setup={setup} edit={edit} />}
              {page === 'controls' && <CardControls setup={setup} edit={edit} />}
              {page === 'delivery' && <DeliveryOptions setup={setup} edit={edit} changeAddress={() => setSheet('address')} />}
              {page === 'intro' && <PhysicalIntro />}
              {page === 'design' && <Design card={setup} selected={design} choose={setDesign} />}
              {page === 'pin' && <CardPin digits={pin} change={setPin} />}
              {review && <>
                <h1 className="np-text-title-screen">Review the card</h1>
                {(forTeam || setup.kind !== 'subscription') && <List>
                  {forTeam ? <ListItem inverted subtitle="Cardholder" title={recipient}
                    media={<ListItem.AvatarView size={40} profileName={recipient} />}
                    control={<ListItem.Button priority="secondary-neutral" onClick={() => go('choose', 'pop')}>Edit</ListItem.Button>} /> :
                    <ListItem inverted subtitle="Card type" title={typeName[setup.kind] + ' ' + designs[setup.kind][design].name}
                      media={<CardThumbnail className="order-review__thumbnail" image={designs[setup.kind][design].image} />}
                      control={<ListItem.Button priority="secondary-neutral" onClick={() => go('design', 'pop')}>Edit</ListItem.Button>} />}
                  {physical && !forTeam && <>
                    <ListItem inverted subtitle="Name on card" title={details.name}
                      media={<ListItem.AvatarView size={40}><CardDetail size={24} /></ListItem.AvatarView>}
                      control={<ListItem.Button priority="secondary-neutral" onClick={() => setSheet('name')}>Edit</ListItem.Button>} />
                    <ListItem inverted subtitle="PIN" title="••••"
                      media={<ListItem.AvatarView size={40}><Dial size={24} /></ListItem.AvatarView>}
                      control={<ListItem.Button priority="secondary-neutral" onClick={() => go('pin', 'pop')}>Edit</ListItem.Button>} />
                  </>}
                </List>}
                {physical && <CardContainer className="order-card">
                  <div className="order-review__heading">
                    <h2 className="np-text-body-default">Delivery details</h2>
                    <Button v2 size="sm" priority="secondary-neutral"
                      onClick={() => card ? setSheet('address') : go('delivery', 'pop')}>Edit</Button>
                  </div>
                  <List>
                    <ListItem inverted subtitle="Deliver to" title={[details.street, details.town, details.postcode].join(', ')}
                      media={<ListItem.AvatarView size={32}><House size={24} /></ListItem.AvatarView>} />
                    <ListItem inverted subtitle="Delivery method" title={setup.delivery === 'Express' ? 'Express · 4.99 GBP' : 'Standard post · Free'}
                      media={<ListItem.AvatarView size={32}><House size={24} /></ListItem.AvatarView>} />
                    <ListItem inverted subtitle={forTeam ? 'Available designs' : 'Card price'}
                      title={!forTeam ? designs.physical[design].fee : setup.allowed.map(i => designs.physical[i].name + ' · ' + designs.physical[i].fee).join(', ')}
                      media={<ListItem.AvatarView size={32}><CardWise size={24} /></ListItem.AvatarView>} />
                  </List>
                </CardContainer>}
                <SetupSummary setup={setup} edit={card ? undefined : () => go('setup', 'pop')} />
                {error && <p className="np-text-body-default" role="alert">{error}</p>}
              </>}
            </div>
          </main>
          {page !== 'choose' && <FooterBar>
            <div data-keyboard-footer={page === 'pin' ? '' : undefined}>
              <Button v2 size="lg" priority="primary" block disabled={!valid} onClick={next}>
                {!review ? 'Continue' : !card ? 'Order card' : physical ? 'Confirm delivery' : 'Activate card'}
              </Button>
            </div>
          </FooterBar>}
        </div>
      </StepStack>
      <EditDetailsSheet field={sheet === 'name' || sheet === 'address' ? sheet : null}
        nameTitle="Name on card" draft={details} onClose={() => setSheet(null)}
        save={values => {
          const merged = { ...details, ...values }
          if (card || self) setDelivery(merged)
          if (!card) edit({ address: { street: merged.street, town: merged.town, postcode: merged.postcode } })
          setSheet(null)
        }} />
      <BottomSheet open={sheet === 'wallet'} onClose={() => setSheet(null)} title="Add to Apple Wallet">
        <div className="order-sheet-body order-fields">
          {sheet === 'wallet' && walletCardId && <>
            <p className="np-text-body-large">This preview won’t change your Apple Wallet.</p>
            <Button v2 size="lg" priority="primary" block onClick={() => {
              if (submit({ type: 'wallet', id: walletCardId })) { setSheet(null); finish('Cards') }
            }}>Add card</Button>
            {error && <p role="alert">{error}</p>}
          </>}
        </div>
      </BottomSheet>
    </>
  )
}

function Design({ card, selected, choose }: { card: Setup; selected: number; choose: (i: number) => void }) {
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
