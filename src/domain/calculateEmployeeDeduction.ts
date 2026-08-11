import { euros, money, type Money } from './money'

const LOW_INCOME_LIMIT = euros(15_000)
const MIDDLE_INCOME_LIMIT = euros(28_000)
const UPPER_INCOME_LIMIT = euros(50_000)
const FULL_YEAR_DAYS = 365

export function calculateEmployeeWorkDeduction(taxableIncome: Money, daysWorked = FULL_YEAR_DAYS): Money {
  if (!Number.isInteger(daysWorked) || daysWorked < 1 || daysWorked > FULL_YEAR_DAYS) {
    throw new Error('daysWorked must be an integer between 1 and 365.')
  }

  if (taxableIncome <= LOW_INCOME_LIMIT) {
    return money(Math.max(euros(690), Math.floor((euros(1_955) * daysWorked + 182) / FULL_YEAR_DAYS)))
  }
  if (taxableIncome <= MIDDLE_INCOME_LIMIT) {
    return money(euros(1_910) + Math.floor((euros(1_190) * (MIDDLE_INCOME_LIMIT - taxableIncome)) / euros(13_000)))
  }
  if (taxableIncome <= UPPER_INCOME_LIMIT) {
    return money(Math.floor((euros(1_910) * (UPPER_INCOME_LIMIT - taxableIncome)) / euros(22_000)))
  }
  return money(0)
}
