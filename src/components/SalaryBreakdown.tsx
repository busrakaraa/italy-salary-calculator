import { formatEuroPrecise } from './format'
import type { SalaryCalculationResult } from '../domain/types'

interface SalaryBreakdownProps { result: SalaryCalculationResult }

export function SalaryBreakdown({ result }: SalaryBreakdownProps) {
  const rows = [
    ['Gross annual salary (RAL)', result.grossSalary, 'base'],
    ['Employee INPS contribution', result.employeeInps, 'minus'],
    ['Taxable income', result.taxableIncome, 'subtotal'],
    ['Gross IRPEF', result.grossIrpef, 'minus'],
    ['Employee work-income deduction', result.employeeWorkDeduction, 'plus'],
    ['Net national IRPEF', result.netNationalIrpef, 'minus'],
    ['Regional IRPEF', result.regionalTax, 'minus'],
    ['Municipal IRPEF', result.municipalTax, 'minus'],
  ] as const

  return <section className="breakdown" aria-labelledby="breakdown-title"><h3 id="breakdown-title">Salary Breakdown</h3><dl>
    {rows.map(([label, value, kind]) => <div className={`breakdown-row ${kind}`} key={label}><dt>{label}</dt><dd>{value === null ? 'Pending verification' : <>{kind === 'minus' ? '− ' : kind === 'plus' ? '+ ' : ''}{formatEuroPrecise(value)}</>}</dd></div>)}
    <div className="breakdown-row total"><dt>Net annual salary</dt><dd>{result.netAnnualSalary === null ? 'Unavailable' : formatEuroPrecise(result.netAnnualSalary)}</dd></div>
  </dl></section>
}
