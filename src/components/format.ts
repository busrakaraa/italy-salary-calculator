import type { Money } from '../domain/money'

export function formatEuro(amount: Money): string {
  return `€ ${new Intl.NumberFormat('it-IT', { maximumFractionDigits: 0 }).format(amount / 100)}`
}

export function formatEuroPrecise(amount: Money): string {
  return `€ ${new Intl.NumberFormat('it-IT', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(amount / 100)}`
}
