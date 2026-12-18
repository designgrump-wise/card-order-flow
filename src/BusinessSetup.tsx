import { AvatarView, CardContainer, Field, Input, List, ListItem } from '@transferwise/components'
import { Briefcase, Calendar, Cog, Edit, FastFlag, Globe, Laptop, People, Plane, ShoppingBag, Star } from '@transferwise/icons'
import { CardThumbnail } from '../components/CardThumbnail'
import { GlassSwitch } from '../components/GlassSwitch'
import { KeyValueRow } from '../components/KeyValueRow'
import { OptionRow } from '../components/OptionRow'
import { SheetSelect } from '../components/SheetSelect'
import { LimitAmount, MonthlyLimit } from './Fields'
import { validLimit } from './model.js'
import {
  businessProfile, cardName, cardNameLimit, choosePurpose, controlNames, controls, designs, enabled, locked,
  purposeFor, purposes, spendingSources, team, typeName,
  type Viewer, type Setup, type Control, type Purpose,
} from './business'

type Editor = { setup: Setup; edit: (changes: Partial<Setup>) => void }

export function ChooseHolder({ choose }: { choose: (holder: Viewer) => void }) {
  return (
    <>
      <h1 className="np-text-title-screen">Choose a cardholder</h1>
      <CardContainer spotlight="active" className="order-card">
        <h2 className="np-text-body-default">You</h2>
        <List>
          <OptionRow title={businessProfile.admin} media={<ListItem.AvatarView size={32} profileName={businessProfile.admin} />}
            control={<ListItem.Navigation onClick={() => choose('admin')} />} />
        </List>
      </CardContainer>
      <CardContainer spotlight="active" className="order-card">
        <h2 className="np-text-body-default">Your team</h2>
        <p className="np-text-body-default">These team members have permission to pay by card.</p>
        <List>
          {team.map(({ id, name }) => <OptionRow key={id} title={name}
            media={<ListItem.AvatarView size={32} profileName={name} />}
            control={<ListItem.Navigation onClick={() => choose(id)} />} />)}
        </List>
      </CardContainer>
    </>
  )
}

const purposeIcons = {
  'General spending': ShoppingBag, Subscription: Calendar, 'Online spending': Globe,
  Travel: Plane, 'Team building': People, Other: Briefcase,
}
const sourceIcons = { 'Current account': FastFlag, Design: Edit, Operations: Cog, Engineering: Laptop, Leadership: Star }

function pickerOption<T extends string>(title: T, Icon: typeof ShoppingBag, type: 'purpose' | 'source') {
  const style = type === 'purpose'
    ? { backgroundColor: 'var(--color-dark-gold)', color: 'var(--color-bright-yellow)' }
    : { backgroundColor: 'var(--color-forest-green)', color: 'var(--color-bright-green)' }
  return {
    value: title, title,
    icon: <AvatarView size={24} className="order-option-avatar" style={style} aria-hidden="true"><Icon size={16} /></AvatarView>,
    media: <ListItem.AvatarView size={32} className="order-option-avatar" style={style} aria-hidden="true"><Icon size={24} /></ListItem.AvatarView>,
  }
}

const purposeOptions = purposes.map(title => pickerOption(title, purposeIcons[title], 'purpose'))
const sourceOptions = spendingSources.map(title => pickerOption(title, sourceIcons[title], 'source'))

export function CardSetup({ setup, edit }: Editor) {
  const subscription = setup.kind === 'subscription'
  const purposeLabel = 'What will the card be used for?'
  return (
    <>
      <h1 className="np-text-title-screen">Set up the card</h1>
      <CardContainer spotlight="active" className="order-card" role="group" aria-label={purposeLabel}>
        <h2 className="np-text-body-default">{purposeLabel}</h2>
        <SheetSelect<Purpose> variant="sheet" name="purpose" sheetTitle={purposeLabel}
          options={purposeOptions} value={purposeFor(setup)}
          onChange={purpose => edit(choosePurpose(setup.kind, purpose))} />
      </CardContainer>
      <CardContainer spotlight="active" className="order-card">
        <h2 className="np-text-body-default">Spending from</h2>
        <SheetSelect<string> variant="sheet" name="source" label="Choose account or group" sheetTitle="Spending from"
          options={sourceOptions} value={setup.source} onChange={source => edit({ source })} />
      </CardContainer>
      <CardContainer spotlight="active" className="order-card">
        <h2 className="np-text-body-default">Format</h2>
        <List>
          {(['digital', 'physical'] as const).map(kind => {
            const disabled = subscription && kind === 'physical'
            return <ListItem key={kind} title={typeName[kind]} disabled={disabled}
              subtitle={disabled ? 'Unavailable for subscriptions' : kind === 'digital'
                ? 'Best for online shopping and subscriptions' : 'Best for in-person spending and travel'}
              control={<ListItem.Radio name="format" value={kind}
                checked={kind === 'digital' ? setup.kind !== 'physical' : setup.kind === 'physical'}
                onChange={() => { if (!subscription) edit({ kind }) }} />} />
          })}
        </List>
      </CardContainer>
      {setup.kind === 'physical' && setup.holder !== 'admin' && <CardContainer spotlight="active" className="order-card">
        <h2 className="np-text-body-default">Which designs can they choose from?</h2>
        <List>
          {designs.physical.map((design, index) => {
            const allowed = setup.allowed.includes(index)
            return <OptionRow key={index} title={design.name} subtitle={design.fee}
              media={<CardThumbnail image={design.image} />}
              control={<ListItem.Checkbox checked={allowed}
                onChange={() => edit({ allowed: allowed ? setup.allowed.filter(i => i !== index) : [...setup.allowed, index] })} />} />
          })}
        </List>
        {!setup.allowed.length && <p role="alert" className="np-text-body-default">Choose at least one design.</p>}
      </CardContainer>}
    </>
  )
}

export function CardControls({ setup, edit }: Editor) {
  function toggle(key: Control) {
    const disabled = locked(setup.kind, key) ||
      ((key === 'click' || key === 'insecure') && !enabled(setup, 'online'))
    return <OptionRow key={key} title={controlNames[key]}
      control={<GlassSwitch checked={enabled(setup, key)} aria-label={controlNames[key]}
        disabled={disabled} onClick={() => edit({ switches: { ...setup.switches, [key]: !setup.switches[key] } })} />} />
  }
  return (
    <>
      <h1 className="np-text-title-screen">Set card controls</h1>
      <CardContainer spotlight="active" className="order-card order-card--form">
        <Field label="Card name">
          <Input type="text" maxLength={cardNameLimit} value={cardName(setup)} onChange={e => edit({ label: e.target.value })} />
        </Field>
      </CardContainer>
      {setup.kind === 'subscription' ? <CardContainer spotlight="active" className="order-card">
        <h2 className="np-text-body-default">Spend limits</h2>
        <SheetSelect<string> variant="sheet" name="vendor" label="Choose vendor"
          value={setup.vendor} onChange={vendor => edit({ vendor })} placeholder="Select vendor"
          options={['1Password', 'Adobe', 'Google Workspace', 'Slack'].map(title => ({ value: title, title }))} />
        <SheetSelect<Setup['frequency']> variant="sheet" name="frequency" label="Frequency"
          value={setup.frequency} onChange={frequency => edit({ frequency })}
          options={[{ value: 'Monthly', title: 'Monthly' }, { value: 'Yearly', title: 'Yearly' }]} />
        <LimitAmount amount={setup.subscriptionLimit} label="Limit in EUR" code="EUR"
          change={subscriptionLimit => edit({ subscriptionLimit })} />
        {!validLimit(setup.subscriptionLimit) && <p className="np-text-body-default" role="alert">Enter a positive amount.</p>}
      </CardContainer> : <CardContainer spotlight="active" className={setup.limited ? 'order-card' : 'order-card order-card--list'}>
        <List>
          <OptionRow title="Set a spending limit" control={<GlassSwitch aria-label="Set a spending limit"
            checked={setup.limited} onClick={() => edit({ limited: !setup.limited })} />} />
        </List>
        {setup.limited && <MonthlyLimit amount={setup.amount} change={amount => edit({ amount })} />}
        {setup.limited && setup.amount && !validLimit(setup.amount) &&
          <p className="np-text-body-default" role="alert">Enter a positive amount with up to 2 decimal places.</p>}
      </CardContainer>}
      <CardContainer spotlight="active" className="order-card order-card--list">
        <h2 className="np-text-body-default">Card controls</h2>
        <List>{controls.slice(0, 3).map(toggle)}</List>
      </CardContainer>
      <CardContainer spotlight="active" className="order-card order-card--list">
        <h2 className="np-text-body-default">Advanced controls</h2>
        <List>{controls.slice(3).map(toggle)}</List>
      </CardContainer>
    </>
  )
}

export function DeliveryOptions({ setup, edit, changeAddress }: Editor & { changeAddress: () => void }) {
  return (
    <>
      <h1 className="np-text-title-screen">Where shall we send the card?</h1>
      <CardContainer spotlight="active" className="order-card order-card--delivery">
        <KeyValueRow label="Delivery address" value={Object.values(setup.address).join(', ')}
          action={{ label: 'Edit', onClick: changeAddress }} />
        <SheetSelect<Setup['delivery']> variant="sheet" name="delivery" label="Delivery method"
          value={setup.delivery} onChange={delivery => edit({ delivery })}
          options={[{ value: 'Standard post', title: 'Standard post · Free' }, { value: 'Express', title: 'Express · 4.99 GBP' }]} />
      </CardContainer>
    </>
  )
}
