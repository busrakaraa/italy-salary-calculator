import { useState } from 'react'
import './App.css'
import { SalaryForm } from './components/SalaryForm'
import { SalaryResult } from './components/SalaryResult'
import { calculateNetSalary } from './domain/calculateNetSalary'
import type { SalaryCalculationInput, SalaryCalculationResult } from './domain/types'

function App() {
  const [result, setResult] = useState<SalaryCalculationResult | null>(null)

  function calculateSalary(input: SalaryCalculationInput) {
    setResult(calculateNetSalary(input))
  }

  return (
    <div className="app">
      <header className="header">
        <div className="logo"><span className="logo-mark">J</span><span>jethr</span></div>
        <span className="year-badge">2026 estimate</span>
      </header>
      <main>
        <section className="hero">
          <div className="hero-content">
            <span className="eyebrow">ITALY · EMPLOYEE PAYROLL ESTIMATE</span>
            <h1>Know what your RAL<br />means in net pay.</h1>
            <p>Enter your RAL and location to estimate your 2026 annual and<br />average monthly net salary.</p>
          </div>
        </section>
        <section className="calculator" id="calculator">
          <SalaryForm onCalculate={calculateSalary} />
          <SalaryResult result={result} />
        </section>
      </main>
    </div>
  )
}

export default App
