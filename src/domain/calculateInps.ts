import { addMoney, applyBasisPoints, minMoney, money, subtractMoney, type Money } from './money'

/** Prototype assumption only: not a universal employee contribution rate. */
export const PROTOTYPE_EMPLOYEE_INPS_RATE_BASIS_POINTS = 919
export const ADDITIONAL_CONTRIBUTION_RATE_BASIS_POINTS = 100
export const ADDITIONAL_CONTRIBUTION_THRESHOLD_2026 = money(5_622_400)
export const GENERAL_CONTRIBUTION_CEILING_2026 = money(12_229_500)

export interface InpsResult {
  contributionBase: Money
  baseContribution: Money
  additionalContribution: Money
  totalContribution: Money
}

export function calculateEmployeeInps(ral: Money): InpsResult {
  // The prototype applies the published general ceiling to its proxy contribution profile.
  const contributionBase = minMoney(ral, GENERAL_CONTRIBUTION_CEILING_2026)
  const baseContribution = applyBasisPoints(contributionBase, PROTOTYPE_EMPLOYEE_INPS_RATE_BASIS_POINTS)
  const additionalContribution = applyBasisPoints(
    subtractMoney(contributionBase, ADDITIONAL_CONTRIBUTION_THRESHOLD_2026),
    ADDITIONAL_CONTRIBUTION_RATE_BASIS_POINTS,
  )

  return { contributionBase, baseContribution, additionalContribution, totalContribution: addMoney(baseContribution, additionalContribution) }
}
