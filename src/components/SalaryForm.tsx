import { useState, type FormEvent } from 'react'
import { money } from '../domain/money'
import { CITIES, type ChildrenCount, type City, type SalaryCalculationInput } from '../domain/types'

interface SalaryFormProps {
  onCalculate: (input: SalaryCalculationInput) => void
}

const CITY_LABELS: Record<City, string> = {
  venezia: 'Venezia', milano: 'Milano', roma: 'Roma', napoli: 'Napoli', bolzano: 'Bolzano',
}

function parseEuroToCents(value: string): number | null {
  const normalized = value.trim().replace(/\./g, '').replace(',', '.')
  if (!/^\d+(\.\d{1,2})?$/.test(normalized)) return null
  const parsed = Number(normalized)
  if (!Number.isFinite(parsed) || parsed <= 0) return null
  return Math.round(parsed * 100)
}

export function SalaryForm({ onCalculate }: SalaryFormProps) {
  const [ral, setRal] = useState('')
  const [city, setCity] = useState<City>('venezia')
  const [children, setChildren] = useState<ChildrenCount>(0)
  const [error, setError] = useState<string | null>(null)

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const cents = parseEuroToCents(ral)
    if (cents === null) {
      setError('Enter a valid annual gross salary greater than €0.')
      return
    }
    setError(null)
    onCalculate({ ral: money(cents), city, children })
  }

  return (
    <form className="salary-form card" onSubmit={submit} noValidate>
      <div className="section-heading">
        <p className="eyebrow">Your details</p>
        <h2>Calculate your estimate</h2>
      </div>

      <div className="field">
        <label htmlFor="ral">Annual Gross Salary (RAL)</label>
        <div className="money-input">
          <span aria-hidden="true">€</span>
          <input id="ral" name="ral" value={ral} onChange={(event) => setRal(event.target.value)} inputMode="decimal" placeholder="e.g. 50.000" aria-describedby={error ? 'ral-error' : 'ral-help'} aria-invalid={Boolean(error)} />
        </div>
        <small id="ral-help">Your annual contractual gross salary, including the 13th payment.</small>
        {error && <p id="ral-error" className="field-error" role="alert">{error}</p>}
      </div>

      <div className="field">
        <label htmlFor="city">Location</label>
        <select id="city" value={city} onChange={(event) => setCity(event.target.value as City)}>
          {CITIES.map((item) => <option key={item} value={item}>{CITY_LABELS[item]}</option>)}
        </select>
        <small>Used as your assumed fiscal domicile for local tax.</small>
      </div>

      <div className="field">
        <label htmlFor="children">Dependent Children</label>
        <select id="children" value={children} onChange={(event) => setChildren((event.target.value === '3+' ? '3+' : Number(event.target.value)) as ChildrenCount)}>
          <option value={0}>0</option><option value={1}>1</option><option value={2}>2</option><option value="3+">3+</option>
        </select>
        <small>Count is recorded, but does not create a simplified tax deduction.</small>
      </div>

      <button className="primary-button" type="submit">Calculate <span aria-hidden="true">→</span></button>
    </form>
  )
}
