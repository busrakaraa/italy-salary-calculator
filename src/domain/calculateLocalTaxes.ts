import { applyBasisPoints, subtractMoney, ZERO_MONEY, type Money } from './money'
import { LOCATION_CONFIGS } from './locationConfig'
import { calculateProgressiveTax } from './taxBands'
import type { City } from './types'

export interface LocalTaxResult {
  regionalTax: Money
  municipalTax: Money | null
  municipalStatus: 'verified' | 'verified_by_municipality_pending_MEF_2026_registry' | 'unverified'
}

export function calculateLocalTaxes(taxableIncome: Money, city: City): LocalTaxResult {
  const location = LOCATION_CONFIGS[city]
  const grossRegionalTax = calculateProgressiveTax(taxableIncome, location.regional.bands)
  const regionalTax = subtractMoney(grossRegionalTax, location.regional.deduction(taxableIncome))

  const { municipal } = location
  if (municipal.status === 'unverified' || municipal.exemptionThreshold === undefined || municipal.rateBasisPoints === undefined) {
    return { regionalTax, municipalTax: null, municipalStatus: municipal.status }
  }

  // Municipal exemptions are thresholds: above the threshold, the rate applies to the full base.
  const municipalTax = taxableIncome <= municipal.exemptionThreshold
    ? ZERO_MONEY
    : applyBasisPoints(taxableIncome, municipal.rateBasisPoints)
  return { regionalTax, municipalTax, municipalStatus: municipal.status }
}
