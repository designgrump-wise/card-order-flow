import { useState } from 'react'
import { Button, Field, Input, MoneyInput } from '@transferwise/components'
import type { Details } from './model.js'
import './Order.css'

type AmountProps = { amount: string; change: (amount: string) => void }

export function MonthlyLimit(props: AmountProps) {
  return <LimitAmount {...props} label="Monthly limit in GBP" code="GBP" />
}

export function LimitAmount({ amount, change, label, code }: AmountProps & { label: string; code: 'GBP' | 'EUR' }) {
  const currency = { value: code, label: code, currency: code }
  return (
    <Field label={label}>
      <MoneyInput amount={amount ? Number(amount) : null} selectedCurrency={currency} currencies={[]}
        onAmountChange={value => change(value == null ? '' : String(value))} searchPlaceholder="" />
    </Field>
  )
}

const address = [
  ['street', 'Street address', 'street-address', 64],
  ['town', 'Town or city', 'address-level2', 32],
  ['postcode', 'Postcode', 'postal-code', 32],
] as const
const name = [['name', 'Full name', 'name', 32]] as const

export function EditDetails({ field, draft, save }: {
  field: 'name' | 'address'
  draft: Details
  save: (values: Partial<Details>) => void
}) {
  const [values, set] = useState(draft)
  const fields = field === 'name' ? name : address
  const trimmed = Object.fromEntries(fields.map(([key]) => [key, values[key].trim()]))
  const complete = Object.values(trimmed).every(Boolean)
  return (
    <form className="order-fields" onSubmit={event => {
      event.preventDefault()
      if (complete) save(trimmed)
    }}>
      {fields.map(([key, label, autoComplete, maxLength]) => (
        <Field key={key} label={label}>
          <Input type="text" value={values[key]} autoComplete={autoComplete} maxLength={maxLength}
            onChange={event => set({ ...values, [key]: event.target.value })} />
        </Field>
      ))}
      <Button v2 type="submit" size="lg" block disabled={!complete}>Save</Button>
    </form>
  )
}
