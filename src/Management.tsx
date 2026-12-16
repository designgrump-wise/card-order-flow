import { useEffect, useState } from 'react'
import { Button, List, ListItem, useSnackbar } from '@transferwise/components'
import { CardWise, Limit } from '@transferwise/icons'
import { BottomSheet } from '../components/BottomSheet'
import { CardThumbnail } from '../components/CardThumbnail'
import { OptionRow } from '../components/OptionRow'
import { KeyValueRow } from '../components/KeyValueRow'
import { MonthlyLimit } from './Fields'
import { useOrder } from './Session'
import { accounts, cardImage, validLimit, type Card, type Sheet } from './model.js'

function CardLimits({ card, save }: { card: Card; save: (limit: number | null) => void }) {
  const [amount, change] = useState(card.limit ? String(card.limit) : '')
  return (
    <div className="order-fields">
      <MonthlyLimit amount={amount} change={change} />
      <Button v2 size="lg" block disabled={!validLimit(amount)} onClick={() => save(Number(amount))}>Save</Button>
      {!!card.limit &&
        <Button v2 size="lg" priority="secondary-neutral" block onClick={() => save(null)}>Remove limit</Button>}
    </div>
  )
}

const titles: Partial<Record<Sheet, string>> = {
  actions: 'Get new card',
  details: 'Card details',
  limits: 'Card limits',
  pin: 'View PIN',
  activate: 'Activate your card',
  replace: 'Which card are you replacing?',
}

export function CardSheets() {
  const { state, dispatch, start, show } = useOrder()
  const { sheet, cards, index, notice } = state
  const card = cards[index]
  const physical = cards.filter(c => c.physical)
  const update = (values: Partial<Card>) => dispatch({ type: 'updateCard', values })
  const dismiss = () => dispatch({ type: 'dismiss' })

  const snackbar = useSnackbar()
  useEffect(() => {
    if (!notice) return
    snackbar({ text: notice })
    dispatch({ type: 'dismiss' })
  }, [notice, dispatch, snackbar])

  return (
    <>
      <BottomSheet open={!!sheet} title={sheet ? titles[sheet] : undefined} onClose={dismiss}>
        <div className="order-sheet-body">
          {sheet === 'actions' && (
            <List>
              <OptionRow title="Get a digital card" media={<ListItem.AvatarView size={24}><CardWise /></ListItem.AvatarView>}
                control={<ListItem.Navigation onClick={() => start('digital')} />} />
              <OptionRow title={physical.length ? 'Replace physical card' : 'Get a physical card'}
                media={<ListItem.AvatarView size={24}><CardWise /></ListItem.AvatarView>}
                control={<ListItem.Navigation onClick={() => physical.length ? show('replace') : start('design')} />} />
              {card && <OptionRow title="Card limits" media={<ListItem.AvatarView size={24}><Limit /></ListItem.AvatarView>}
                control={<ListItem.Navigation onClick={() => show('limits')} />} />}
            </List>
          )}
          {sheet === 'replace' && (
            <List>
              {physical.map(c => (
                <OptionRow key={c.id} title={accounts[c.source]} subtitle={'•••• ' + c.id}
                  media={<CardThumbnail image={cardImage(c.art)} />}
                  control={<ListItem.Navigation onClick={() => start('design', c.id)} />} />
              ))}
            </List>
          )}
          {sheet === 'details' && card && (
            <>
              <KeyValueRow label={card.label || (card.physical ? 'Physical card' : 'Digital card')} value={'•••• ' + card.id} />
              <KeyValueRow label="Cardholder" value={card.name} />
              <KeyValueRow label="Spending from" value={accounts[card.source]} />
              <KeyValueRow label="Card limit" value={card.limit ? '£' + card.limit + ' per month' : 'No limit set'}
                action={{ label: 'Edit', onClick: () => show('limits') }} />
              {card.delivery && <KeyValueRow label={card.delivery} value={card.address} />}
            </>
          )}
          {sheet === 'limits' && card && <CardLimits key={card.id} card={card} save={limit => update({ limit })} />}
          {sheet === 'pin' && <KeyValueRow label="Demo PIN" value="2 7 5 0" />}
          {sheet === 'activate' && (
            <div className="order-fields">
              <p className="np-text-body-large">Have you received your physical card?</p>
              <Button v2 size="lg" block onClick={() => update({ active: true })}>Yes, activate card</Button>
            </div>
          )}
        </div>
      </BottomSheet>
    </>
  )
}
