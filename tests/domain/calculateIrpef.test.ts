import { describe, expect, it } from 'vitest'
import { calculateEmployeeWorkDeduction } from '../../src/domain/calculateEmployeeDeduction'
import { calculateEmployeeInps, GENERAL_CONTRIBUTION_CEILING_2026 } from '../../src/domain/calculateInps'
import { calculateGrossIrpef } from '../../src/domain/calculateIrpef'
import { euros } from '../../src/domain/money'

describe('2026 progressive IRPEF', () => {
  it.each([
    [28_000, 6_440],
    [28_000.01, 6_440.0033],
    [50_000, 13_700],
    [50_000.01, 13_700.0043],
  ])('applies the marginal bands at €%s', (income, expectedTax) => {
    expect(calculateGrossIrpef(euros(income))).toBe(euros(expectedTax))
  })
})

describe('employee work-income deduction', () => {
  it.each([
    [10_000, 1_955],
    [15_000, 1_955],
    [28_000, 1_910],
    [50_000, 0],
    [50_000.01, 0],
  ])('calculates the full-year deduction at €%s', (income, expectedDeduction) => {
    expect(calculateEmployeeWorkDeduction(euros(income))).toBe(euros(expectedDeduction))
  })

  it('applies the €690 floor after partial-year proration', () => {
    expect(calculateEmployeeWorkDeduction(euros(10_000), 30)).toBe(euros(690))
  })
})

describe('prototype employee INPS', () => {
  it('uses the 9.19% proxy below the additional-contribution threshold', () => {
    const result = calculateEmployeeInps(euros(50_000))
    expect(result.baseContribution).toBe(euros(4_595))
    expect(result.additionalContribution).toBe(euros(0))
    expect(result.totalContribution).toBe(euros(4_595))
  })

  it('adds 1% only over €56,224', () => {
    const result = calculateEmployeeInps(euros(75_000))
    expect(result.baseContribution).toBe(euros(6_892.5))
    expect(result.additionalContribution).toBe(euros(187.76))
    expect(result.totalContribution).toBe(euros(7_080.26))
  })

  it('caps the prototype contribution base at the documented general ceiling', () => {
    const result = calculateEmployeeInps(euros(130_000))
    expect(result.contributionBase).toBe(GENERAL_CONTRIBUTION_CEILING_2026)
    expect(result.totalContribution).toBe(euros(11_899.62))
  })
})
