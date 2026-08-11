import { addMoney, applyBasisPoints, money, subtractMoney, ZERO_MONEY, type Money } from './money'
import type { TaxBand } from './types'

export const NATIONAL_IRPEF_BANDS_2026: readonly TaxBand[] = [
  { upperLimit: money(2_800_000), rateBasisPoints: 2_300 },
  { upperLimit: money(5_000_000), rateBasisPoints: 3_300 },
  { upperLimit: null, rateBasisPoints: 4_300 },
]

export function calculateProgressiveTax(income: Money, bands: readonly TaxBand[]): Money {
  let total = ZERO_MONEY
  let lowerLimit = ZERO_MONEY

  for (const band of bands) {
    const upperLimit = band.upperLimit ?? income
    const taxableSlice = money(Math.max(0, Math.min(income, upperLimit) - lowerLimit))
    total = addMoney(total, applyBasisPoints(taxableSlice, band.rateBasisPoints))

    if (band.upperLimit === null || income <= band.upperLimit) {
      return total
    }
    lowerLimit = band.upperLimit
  }

  return total
}

export function calculateFlatTax(income: Money, rateBasisPoints: number): Money {
  return applyBasisPoints(income, rateBasisPoints)
}

export function incomeSlice(income: Money, lowerExclusive: Money): Money {
  return subtractMoney(income, lowerExclusive)
}
