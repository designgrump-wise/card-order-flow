import { useState } from 'react'
import { Button, Field, Input, MoneyInput } from '@transferwise/components'
import type { Details } from './model.js'
import './Order.css'

const currency = { value: 'GBP', label: 'GBP', currency: 'GBP' }

export function MonthlyLimit({ amount, change }: { amount: string; change: (amount: string) => void }) {
  return (
    <Field label="Monthly limit in GBP">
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
