/** Monetary amounts are non-negative integer euro cents. */
export type Money = number & { readonly __brand: 'Money' }

export const ZERO_MONEY = 0 as Money

export function money(cents: number): Money {
  if (!Number.isSafeInteger(cents) || cents < 0) {
    throw new Error('Money must be a non-negative safe integer number of cents.')
  }
  return cents as Money
}

export function euros(amount: number): Money {
  return money(Math.round(amount * 100))
}

export function addMoney(...amounts: Money[]): Money {
  return money(amounts.reduce((total, amount) => total + amount, 0))
}

export function subtractMoney(minuend: Money, subtrahend: Money): Money {
  return money(Math.max(0, minuend - subtrahend))
}

/** Multiplies a cent amount by basis points, rounding half up to the nearest cent. */
export function applyBasisPoints(amount: Money, basisPoints: number): Money {
  return money(Math.floor((amount * basisPoints + 5_000) / 10_000))
}

export function minMoney(left: Money, right: Money): Money {
  return money(Math.min(left, right))
}

export function divideMoney(amount: Money, divisor: number): Money {
  if (!Number.isSafeInteger(divisor) || divisor < 1) throw new Error('divisor must be a positive integer.')
  return money(Math.floor((amount + Math.floor(divisor / 2)) / divisor))
}
