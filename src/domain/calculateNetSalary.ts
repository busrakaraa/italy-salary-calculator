import { divideMoney, subtractMoney, type Money } from './money'
import { calculateEmployeeWorkDeduction } from './calculateEmployeeDeduction'
import { calculateEmployeeInps } from './calculateInps'
import { calculateGrossIrpef } from './calculateIrpef'
import { calculateLocalTaxes } from './calculateLocalTaxes'
import type { SalaryCalculationInput, SalaryCalculationResult } from './types'

const ASSUMPTIONS = [
  'Full-year standard private-sector employee; one employer and no other income.',
  'Employee INPS is a 9.19% prototype proxy, plus 1% above €56,224, capped at the documented €122,295 ceiling.',
  'RAL includes 13 salary payments; monthly net is an annual average divided by 13.',
  'Assegno Unico, treatment integrativo, special tax regimes and family deductions are excluded.',
] as const

function familyAdjustment(children: SalaryCalculationInput['children']): SalaryCalculationResult['familyAdjustment'] {
  if (children === undefined || children === 0) return { status: 'notApplicable' }
  return {
    status: 'notCalculated',
    reason: 'A child count alone cannot determine a legal family-related tax adjustment.',
  }
}

export function calculateNetSalary(input: SalaryCalculationInput): SalaryCalculationResult {
  const inps = calculateEmployeeInps(input.ral)
  const taxableIncome = subtractMoney(input.ral, inps.totalContribution)
  const grossIrpef = calculateGrossIrpef(taxableIncome)
  const employeeWorkDeduction = calculateEmployeeWorkDeduction(taxableIncome)
  const netNationalIrpef = subtractMoney(grossIrpef, employeeWorkDeduction)
  const localTaxes = calculateLocalTaxes(taxableIncome, input.city)
  const netBeforeMunicipalTax = subtractMoney(
    subtractMoney(
      subtractMoney(input.ral, inps.totalContribution),
      netNationalIrpef,
    ),
    localTaxes.regionalTax,
  )
  const netAnnualSalary = localTaxes.municipalTax === null
    ? null
    : subtractMoney(netBeforeMunicipalTax, localTaxes.municipalTax)
  const warnings = localTaxes.municipalStatus === 'verified_by_municipality_pending_MEF_2026_registry'
    ? ['The municipality-published rate is used as a prototype estimate; the 2026 MEF registry record is still pending.']
    : localTaxes.municipalStatus === 'unverified'
      ? ['Municipal tax data for 2026 has not been verified; exact annual and monthly net salary are unavailable.']
      : []

  return {
    grossSalary: input.ral,
    employeeInps: inps.totalContribution,
    taxableIncome,
    grossIrpef,
    employeeWorkDeduction,
    netNationalIrpef,
    regionalTax: localTaxes.regionalTax,
    municipalTax: localTaxes.municipalTax,
    netAnnualSalary,
    averageMonthlyNet: netAnnualSalary === null ? null : divideMoney(netAnnualSalary, 13),
    calculationStatus: netAnnualSalary === null ? 'incomplete' : 'complete',
    familyAdjustment: familyAdjustment(input.children),
    assumptions: ASSUMPTIONS,
    warnings,
  }
}

export function calculateNetBeforeMunicipalTax(result: SalaryCalculationResult): Money {
  return subtractMoney(
    subtractMoney(
      subtractMoney(result.grossSalary, result.employeeInps),
      result.netNationalIrpef,
    ),
    result.regionalTax,
  )
}
