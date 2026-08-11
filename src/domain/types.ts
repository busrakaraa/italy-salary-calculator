import type { Money } from './money'

export const CITIES = ['venezia', 'milano', 'roma', 'napoli', 'bolzano'] as const
export type City = (typeof CITIES)[number]

export type ChildrenCount = 0 | 1 | 2 | '3+'

export interface SalaryCalculationInput {
  ral: Money
  city: City
  children?: ChildrenCount
}

export interface TaxBand {
  upperLimit: Money | null
  rateBasisPoints: number
}

export type MunicipalTaxStatus =
  | 'verified'
  | 'verified_by_municipality_pending_MEF_2026_registry'
  | 'unverified'
export type CalculationStatus = 'complete' | 'incomplete'

export interface FamilyAdjustment {
  status: 'notApplicable' | 'notCalculated'
  reason?: string
}

export interface SalaryCalculationResult {
  grossSalary: Money
  employeeInps: Money
  taxableIncome: Money
  grossIrpef: Money
  employeeWorkDeduction: Money
  netNationalIrpef: Money
  regionalTax: Money
  municipalTax: Money | null
  netAnnualSalary: Money | null
  averageMonthlyNet: Money | null
  calculationStatus: CalculationStatus
  familyAdjustment: FamilyAdjustment
  assumptions: readonly string[]
  warnings: readonly string[]
}
