import type { Money } from './money'
import { calculateProgressiveTax, NATIONAL_IRPEF_BANDS_2026 } from './taxBands'

export function calculateGrossIrpef(taxableIncome: Money): Money {
  return calculateProgressiveTax(taxableIncome, NATIONAL_IRPEF_BANDS_2026)
}
