import { useContext, useEffect, useRef } from 'react'
import { CardContainer, Input, List, ListItem } from '@transferwise/components'
import { Dial, Edit, Passport } from '@transferwise/icons'
import { Illustration } from '@wise/art'
import { EmptyState } from '../components/EmptyState'
import { LeavingLayerContext } from '../components/StepStack'

export function PhysicalIntro() {
  return (
    <EmptyState className="order-intro"
      illustration={<Illustration name="card-business" size="small" disablePadding className="order-intro__card" />}
      heading="Set up your card"
      body="We need a few details from you before we send your new card on its way.">
      <CardContainer spotlight="active" className="order-card order-card--list">
        <List>
          <ListItem title="Choose your card design"
            media={<ListItem.AvatarView size={32}><Edit size={24} /></ListItem.AvatarView>} />
          <ListItem title="Set your PIN"
            media={<ListItem.AvatarView size={32}><Dial size={24} /></ListItem.AvatarView>} />
          <ListItem title="Verify your identity" subtitle="You’ll need a government-issued ID."
            media={<ListItem.AvatarView size={32}><Passport size={24} /></ListItem.AvatarView>} />
        </List>
      </CardContainer>
    </EmptyState>
  )
}

export function CardPin({ digits, change }: { digits: string[]; change: (digits: string[]) => void }) {
  const inputs = useRef<(HTMLInputElement | null)[]>([])
  const leaving = useContext(LeavingLayerContext)

  function focus(index: number) {
    const input = inputs.current[index]
    input?.focus()
    input?.select()
  }

  useEffect(() => {
    // StepStack also mounts a copy of the outgoing page during its transition.
    if (!leaving) focus(0)
  }, [leaving])

  function write(index: number, value: string) {
    const numbers = value.replace(/\D/g, '').slice(0, digits.length)
    if (value && !numbers) return
    const next = [...digits]
    const start = numbers.length === digits.length ? 0 : index
    const inserted = numbers.slice(0, digits.length - start)
    if (!inserted) {
      next[index] = ''
    } else {
      next.splice(start, inserted.length, ...inserted)
      focus(Math.min(start + inserted.length, digits.length - 1))
    }
    change(next)
  }

  return (
    <>
      <h1 className="np-text-title-screen" id="order-pin-title">Set a 4-digit PIN for your card</h1>
      <div className="order-pin" role="group" aria-labelledby="order-pin-title" aria-describedby="order-pin-hint" dir="ltr">
        {digits.map((digit, index) => (
          <Input key={index} ref={el => { inputs.current[index] = el }}
            type="password" inputMode="numeric" pattern="[0-9]" maxLength={1} autoComplete="off"
            aria-label={'PIN digit ' + (index + 1) + ' of 4'} data-keyboard-toolbar="none"
            value={digit} onChange={event => write(index, event.target.value)}
            onFocus={event => event.currentTarget.select()}
            onClick={event => event.currentTarget.select()}
            onPaste={event => {
              event.preventDefault()
              const paste = event.clipboardData.getData('text')
              if (paste) write(index, paste)
            }}
            onKeyDown={event => {
              if (event.key === 'Backspace' && !digit && index > 0) {
                event.preventDefault()
                write(index - 1, '')
                focus(index - 1)
              } else if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
                event.preventDefault()
                focus(index + (event.key === 'ArrowLeft' ? -1 : 1))
              }
            }} />
        ))}
      </div>
      <p id="order-pin-hint" className="np-text-body-default">Use a made-up PIN for this preview.</p>
    </>
  )
}
