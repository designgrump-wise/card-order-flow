import { useState } from 'react'
import { BottomSheet } from '../components/BottomSheet'
import { Button, CardContainer, List, ListItem } from '@transferwise/components'
import { CardWise, Check, Cross } from '@transferwise/icons'
import { CardThumbnail } from '../components/CardThumbnail'
import { KeyValueRow } from '../components/KeyValueRow'
import { Section } from '../components/Section'
import { TaskCard } from '../components/TaskCard'
import { useRouteNavigation } from '../context/RouteNavigation'
import { useBusiness } from './BusinessSession'
import { controlNames, controls, designs, enabled, person, purposeFor, typeName, type Assignment, type Setup } from './business'

export function BusinessHome() {
  const { viewer, pending, cards } = useBusiness()
  const routes = useRouteNavigation()
  if (viewer === 'admin') {
    return <Section>
      <Button v2 size="lg" priority="primary" block onClick={() => routes?.navigate('card-types')}>Order a card</Button>
    </Section>
  }
  if (pending.length) return <Section><PendingCards /></Section>
  if (cards?.length) {
    return <Section>
      <Button v2 size="md" priority="secondary-neutral" block onClick={() => routes?.openTab?.('Cards')}>View cards</Button>
    </Section>
  }
  return <Section>
    <CardContainer className="order-card order-card--list">
      <KeyValueRow label="Your cards" value="When an admin orders a card for you, you’ll see it here." />
    </CardContainer>
  </Section>
}

export function PendingCards() {
  const { pending, select } = useBusiness()
  const routes = useRouteNavigation()
  if (!pending.length) return null
  return (
    <div className="order-fields">
      {pending.map(card => {
        const physical = card.kind === 'physical'
        const label = card.label || card.vendor
        return <TaskCard key={card.id} icon={<CardWise size={24} />} sentiment="warning"
          title={(physical ? 'Set up' : 'Activate') + ' your new ' + card.kind + ' card'}
          description={card.admin + ' ordered ' + (label ? '“' + label + '”' : 'a card') +
            ' for you. ' + (physical ? 'Confirm your details so we can send it.' : 'Activate it to start spending.')}
          actionLabel={physical ? 'Set up card' : 'Activate'}
          onAction={() => { select(card.id); routes?.navigate('card-types') }} />
      })}
    </div>
  )
}

export function TeamOrders() {
  const { viewer, visible } = useBusiness()
  if (viewer !== 'admin' || !visible.length) return null
  return (
    <List>
      {visible.map(card => {
        const status = card.status === 'pending' ? 'Waiting for setup' : card.status === 'active' ? 'Active' : 'On its way'
        return <ListItem key={card.id} title={person(card.holder)?.name}
          subtitle={[card.label || card.vendor || typeName[card.kind] + ' card', status].join(' · ')}
          media={<CardThumbnail image={designs[card.kind][card.design].image} />} />
      })}
    </List>
  )
}

export function SetupSummary({ setup, edit }: { setup: Setup; edit?: () => void }) {
  return (
    <CardContainer className="order-card">
      <KeyValueRow label="Card setup" value={typeName[setup.kind] + ' card'}
        action={edit ? { label: 'Edit', onClick: edit } : undefined} />
      <KeyValueRow label="Purpose" value={purposeFor(setup)} />
      <KeyValueRow label="Spending from" value={setup.source} />
      {setup.label.trim() && <KeyValueRow label="Card label" value={setup.label.trim()} />}
      {setup.kind === 'subscription' ? <>
        <KeyValueRow label="Vendor" value={setup.vendor.trim()} />
        <KeyValueRow label="Frequency" value={setup.frequency} />
        <KeyValueRow label="Limit" value={setup.subscriptionLimit + ' EUR'} />
      </> : <KeyValueRow label="Monthly limit" value={setup.limited ? setup.amount + ' GBP' : 'No card limit'} />}
      <List>
        {controls.map(key => {
          const on = enabled(setup, key)
          const Icon = on ? Check : Cross
          return <ListItem key={key} title={controlNames[key]} paddingY={8}
            media={<ListItem.AvatarView size={24} role="img" aria-label={on ? 'On' : 'Off'}
              style={{ border: 'none', color: on ? 'var(--color-sentiment-positive)' : 'var(--color-sentiment-negative)' }}>
              <Icon size={16} />
            </ListItem.AvatarView>} />
        })}
      </List>
    </CardContainer>
  )
}

export function HolderCard({ card }: { card: Assignment }) {
  const [confirm, setConfirm] = useState(false)
  const { submit, error } = useBusiness()
  return (
    <div className="order-fields">
      <p className="np-text-body-large-bold">{card.status === 'ordered' ? 'On its way' : 'Active'}</p>
      {card.status === 'ordered' && <>
        <Button v2 size="lg" priority="primary" block onClick={() => setConfirm(true)}>Activate your card</Button>
        <BottomSheet open={confirm} onClose={() => setConfirm(false)} title="Activate your card">
          <div className="order-sheet-body order-fields">
            <p className="np-text-body-large">Have you received your physical card?</p>
            <Button v2 size="lg" block onClick={() => {
              if (submit({ type: 'received', id: card.id })) setConfirm(false)
            }}>Yes, activate card</Button>
            {error && <p role="alert">{error}</p>}
          </div>
        </BottomSheet>
      </>}
      {card.inWallet && <p className="np-text-body-large">Added to Apple Wallet</p>}
      <SetupSummary setup={card} />
    </div>
  )
}
