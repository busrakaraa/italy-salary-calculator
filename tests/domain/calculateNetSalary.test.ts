import { describe, expect, it } from 'vitest'
import { calculateLocalTaxes } from '../../src/domain/calculateLocalTaxes'
import { calculateNetBeforeMunicipalTax, calculateNetSalary } from '../../src/domain/calculateNetSalary'
import { euros } from '../../src/domain/money'

describe('regional tax configurations', () => {
  it('applies the Venezia flat regional rate', () => {
    expect(calculateLocalTaxes(euros(20_000), 'venezia').regionalTax).toBe(euros(246))
  })

  it('applies Milano regional rates progressively', () => {
    // €28,000 × 1.23% + €12,000 × 1.58%
    expect(calculateLocalTaxes(euros(40_000), 'milano').regionalTax).toBe(euros(534))
  })

  it('applies the Lazio €60 deduction only in its documented range', () => {
    expect(calculateLocalTaxes(euros(28_500), 'roma').regionalTax).toBe(euros(441.05))
    expect(calculateLocalTaxes(euros(30_001), 'roma').regionalTax).toBe(euros(551.03))
  })

  it('applies Bolzano’s base regional deduction', () => {
    // €40,000 × 1.23% − €430.50
    expect(calculateLocalTaxes(euros(40_000), 'bolzano').regionalTax).toBe(euros(61.5))
  })
})

describe('municipal tax thresholds', () => {
  it.each([
    [10_000, 0],
    [10_001, 80.008],
    [30_000, 240],
  ])('calculates Venezia municipal tax at taxable income €%s', (income, expectedTax) => {
    expect(calculateLocalTaxes(euros(income), 'venezia').municipalTax).toBe(euros(expectedTax))
  })

  it.each([
    [23_000, 0],
    [23_001, 184.008],
    [30_000, 240],
  ])('calculates Milano municipal tax at taxable income €%s', (income, expectedTax) => {
    expect(calculateLocalTaxes(euros(income), 'milano').municipalTax).toBe(euros(expectedTax))
  })

  it.each([
    [14_000, 0],
    [14_001, 126.009],
    [30_000, 270],
  ])('calculates Roma municipal tax at taxable income €%s', (income, expectedTax) => {
    expect(calculateLocalTaxes(euros(income), 'roma').municipalTax).toBe(euros(expectedTax))
  })
})

describe('salary calculations', () => {
  it.each([
    ['venezia', 25_000],
    ['venezia', 30_000],
    ['venezia', 40_000],
    ['venezia', 50_000],
    ['venezia', 75_000],
    ['venezia', 100_000],
    ['milano', 25_000],
    ['milano', 30_000],
    ['milano', 40_000],
    ['milano', 50_000],
    ['milano', 75_000],
    ['milano', 100_000],
  ] as const)(
    'returns a complete %s calculation for RAL €%s when municipal data is available',
    (city, ral) => {
      const result = calculateNetSalary({ ral: euros(ral), city })
      expect(result.grossSalary).toBe(euros(ral))
      expect(result.calculationStatus).toBe('complete')
      expect(result.municipalTax).not.toBeNull()
      expect(result.netAnnualSalary).not.toBeNull()
      expect(result.averageMonthlyNet).not.toBeNull()
      expect(calculateNetBeforeMunicipalTax(result)).toBeGreaterThan(0)
    },
  )

  it('keeps the Milano source caveat in an otherwise complete result', () => {
    const result = calculateNetSalary({ ral: euros(40_000), city: 'milano' })
    expect(result.warnings.join(' ')).toContain('2026 MEF registry record is still pending')
  })

  it.each(['napoli', 'bolzano'] as const)('keeps %s incomplete without an invented municipal rate', (city) => {
    const result = calculateNetSalary({ ral: euros(40_000), city })
    expect(result.calculationStatus).toBe('incomplete')
    expect(result.municipalTax).toBeNull()
    expect(result.netAnnualSalary).toBeNull()
    expect(result.averageMonthlyNet).toBeNull()
  })

  it('does not invent a national child deduction from a simple count', () => {
    const withoutChildren = calculateNetSalary({ ral: euros(40_000), city: 'venezia', children: 0 })
    const withThreeChildren = calculateNetSalary({ ral: euros(40_000), city: 'venezia', children: '3+' })

    expect(withThreeChildren.netNationalIrpef).toBe(withoutChildren.netNationalIrpef)
    expect(withThreeChildren.familyAdjustment.status).toBe('notCalculated')
  })
})
