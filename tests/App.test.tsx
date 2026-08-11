import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import App from '../src/App'

function calculate(ral: string, city = 'venezia', children = '0') {
  fireEvent.change(screen.getByLabelText('Annual Gross Salary (RAL)'), { target: { value: ral } })
  fireEvent.change(screen.getByLabelText('Location'), { target: { value: city } })
  fireEvent.change(screen.getByLabelText('Dependent Children'), { target: { value: children } })
  fireEvent.click(screen.getByRole('button', { name: /calculate/i }))
}

afterEach(cleanup)

describe('salary calculator UI', () => {
  it('renders the input form', () => {
    render(<App />)
    expect(screen.getByLabelText('Annual Gross Salary (RAL)')).toBeTruthy()
    expect(screen.getByLabelText('Location')).toBeTruthy()
    expect(screen.getByLabelText('Dependent Children')).toBeTruthy()
  })

  it('rejects an invalid RAL', () => {
    render(<App />)
    calculate('0')
    expect(screen.getByRole('alert').textContent).toContain('Enter a valid annual gross salary greater than €0.')
  })

  it('runs the domain calculation and renders a complete Venezia result', () => {
    render(<App />)
    calculate('30000', 'venezia')
    expect(screen.getByText('Estimated annual net salary')).toBeTruthy()
    expect(screen.getByText('Net annual salary')).toBeTruthy()
    expect(screen.queryByText(/unavailable for this location/i)).toBeNull()
  })

  it.each(['napoli', 'bolzano'])('renders an incomplete result for %s', (city) => {
    render(<App />)
    calculate('30000', city)
    expect(screen.getByText('2026 net salary estimate unavailable for this location')).toBeTruthy()
    expect(screen.getByText('Pending verification')).toBeTruthy()
  })

  it.each(['milano', 'roma'])('shows the municipal source caveat for %s', (city) => {
    render(<App />)
    calculate('30000', city)
    expect(screen.getByText(/2026 MEF registry record is still pending/i)).toBeTruthy()
  })

  it('shows the children information note without changing tax logic in the UI', () => {
    render(<App />)
    calculate('30000', 'venezia', '3+')
    expect(screen.getByText(/Child-related tax adjustments are not included/i)).toBeTruthy()
  })
})
