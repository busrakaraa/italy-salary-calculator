# Italian Net Salary Calculator

A transparent prototype for estimating an Italian employee’s 2026 net salary, with a responsive React single-page interface.

## Install and run

```bash
npm install
npm run dev
```

Run checks:

```bash
npm run build
npm run lint
npm test
```

## Architecture

- `src/domain/` — pure TypeScript calculation functions and tax configuration; no React or browser dependencies.
- `tests/domain/` — Vitest unit tests for rules, thresholds and incomplete-data handling.
- `docs/calculation-spec.md` — approved rules, sources, assumptions and scope.
- `src/components/` — accessible React form, result, breakdown, warning and assumptions components. React only manages input, interaction and rendering.

The domain entry point is `calculateNetSalary`. It returns every verified annual component and explicit calculation status/warnings, rendered by the UI without duplicating financial formulas.

## Current scope

- RAL, city and optional count-only children indicator.
- Prototype employee INPS: 9.19% plus 1% over €56,224; the documented €122,295 general ceiling is applied to this proxy profile.
- Progressive 2026 national IRPEF: 23% / 33% / 43%.
- Full-year employee work-income deduction.
- Verified 2026 regional tax configurations for Venezia, Milano, Roma, Napoli and Bolzano.
- Municipal tax: Venezia verified for 2026; Milano and Roma municipality-verified for prototype use with a pending-MEF-registry warning.

## Important limitations

Napoli and Bolzano municipal 2026 rates remain unverified. For them, `municipalTax`, `netAnnualSalary` and `averageMonthlyNet` return `null`, and the result has `calculationStatus: 'incomplete'`. Venezia returns an exact result; Milano and Roma return an exact prototype result with a municipality-source/MEF-pending caveat. The domain layer never substitutes a prior-year municipal rate.

Children never create a fabricated national deduction from a simple count. Any non-zero count returns a `notCalculated` family adjustment. Assegno Unico, treatment integrativo, special regimes, other income, benefits and payroll withholding timing are out of scope. `RAL / 13` will be an average monthly figure only once complete municipal data is available.
