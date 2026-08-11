import type { SalaryCalculationResult } from '../domain/types'

export function Assumptions({ assumptions }: Pick<SalaryCalculationResult, 'assumptions'>) {
  return <details className="assumptions"><summary>Assumptions &amp; Methodology</summary><p>2026 tax rules are applied to a full-year permanent private-sector employee with one employer, no additional income, special tax regime, disability or special deductions.</p><ul>{assumptions.map((assumption) => <li key={assumption}>{assumption}</li>)}<li>Local tax is based on the selected city as fiscal domicile.</li><li>Results are estimates, not an official payslip or tax return.</li></ul></details>
}
