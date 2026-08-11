import { Assumptions } from './Assumptions'
import { SalaryBreakdown } from './SalaryBreakdown'
import { formatEuro } from './format'
import { WarningMessage } from './WarningMessage'
import type { SalaryCalculationResult } from '../domain/types'

interface SalaryResultProps { result: SalaryCalculationResult | null }

export function SalaryResult({ result }: SalaryResultProps) {
  if (result === null) return <aside className="result-panel empty-state"><p className="eyebrow">Your estimate</p><h2>Clear numbers, explained.</h2><p>We’ll show each tax component from RAL to net salary, with the assumptions behind it.</p><div className="empty-lines" aria-hidden="true"><span /><span /><span /></div></aside>

  const isIncomplete = result.calculationStatus === 'incomplete'
  const hasChildrenNote = result.familyAdjustment.status === 'notCalculated'
  return <aside className="result-panel" aria-live="polite">
    <p className="eyebrow">Estimated Net Salary</p>
    {isIncomplete ? <><h2>2026 net salary estimate unavailable for this location</h2><p className="result-subtitle">The municipal IRPEF configuration could not be verified from an official 2026 source yet.</p></> : <><p className="metric-label">Estimated annual net salary</p><p className="annual-net">{formatEuro(result.netAnnualSalary!)}</p><div className="monthly-net"><span>Average monthly net</span><strong>{formatEuro(result.averageMonthlyNet!)}</strong><small>Average monthly net over 13 payments</small></div></>}
    {result.warnings.map((warning) => <WarningMessage key={warning} tone={isIncomplete ? 'warning' : 'info'}>{warning}</WarningMessage>)}
    {hasChildrenNote && <WarningMessage>Child-related tax adjustments are not included because an exact calculation requires additional information such as age, fiscal dependency, months and allocation between parents.</WarningMessage>}
    <SalaryBreakdown result={result} />
    <Assumptions assumptions={result.assumptions} />
  </aside>
}
