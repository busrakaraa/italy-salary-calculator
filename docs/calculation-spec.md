# Italian Net Salary Calculator — 2026 calculation specification

**Research date:** 10 August 2026  
**Scope:** an Italian-resident, full-time, permanent, private-sector employee. Results are annual estimates, not a payslip or tax return.

> Important: local addizionali are set locally and can change. Before shipping the calculator, re-check the MEF registry and preserve the source URL/date alongside every annual configuration. The published registry did not yet show a 2026 municipal entry for several target cities at the research date; the product must not silently claim an unverified rate is a 2026 rule.

## 1. Calculation flow

1. Start with contractual annual gross pay (`RAL`). A 13th payment is included in RAL.
2. Calculate the employee social-security contribution. For the initial prototype this is a clearly labelled **9.19% proxy** for a standard private non-agricultural employee, plus the statutory 1% additional contribution over the 2026 pensionable-band threshold. The exact employee rate varies by employer classification and CCNL, so it cannot be derived from “IT sector” alone.
3. `taxableIncome = RAL - employeeINPS`. This is the simplified IRPEF/addizionali base; no other deductible charges are modelled.
4. Calculate gross national IRPEF progressively from taxable income.
5. Subtract the employee work-income deduction (pro-rated only if employment is not for all 365 days; this prototype assumes 365 days). The result cannot be below zero.
6. Calculate the regional and municipal IRPEF addizionali from the same taxable-income base, applying the selected location’s brackets, threshold/exemption and any location-specific deduction that the input model can support.
7. `netAnnual = RAL - employeeINPS - nationalIRPEFNet - regionalAddizionaleNet - municipalAddizionale`.
8. `averageMonthlyNet = netAnnual / 13`. This is an annual average allocated over thirteen pay packets, **not** a forecast of each individual monthly payslip. Payroll timing of addizionale balances/acconti is outside scope.

## 2. Formulas and implementation pseudocode

All money should be retained in integer cents (or a decimal money library) and rounded only at documented display/withholding boundaries. Do not use binary floating-point sums for money.

```ts
function progressiveTax(income: Money, bands: Band[]) {
  // each band has an upper limit (or null) and a marginal rate
  let tax = 0
  let lower = 0
  for (const band of bands) {
    const slice = Math.max(0, Math.min(income, band.upper ?? income) - lower)
    tax += slice * band.rate
    if (band.upper === null || income <= band.upper) break
    lower = band.upper
  }
  return tax
}

employeeINPS = RAL * 0.0919 + max(0, RAL - 56_224) * 0.01 // prototype proxy
taxableIncome = max(0, RAL - employeeINPS)
grossIRPEF = progressiveTax(taxableIncome, nationalBands)
nationalIRPEFNet = max(0, grossIRPEF - employeeWorkDeduction(taxableIncome))
regional = max(0, progressiveTax(taxableIncome, regionalBands) - regionalDeductions)
municipal = taxableIncome <= municipalExemption ? 0 : municipalTax(taxableIncome)
netAnnual = RAL - employeeINPS - nationalIRPEFNet - regional - municipal
```

### National IRPEF bands (2026)

| Taxable-income slice | Marginal rate |
| --- | ---: |
| €0–28,000 | 23% |
| €28,000–50,000 | 35% |
| over €50,000 | 43% |

Thus the implementation is `23% * min(I, 28,000) + 35% * min(max(I - 28,000, 0), 22,000) + 43% * max(I - 50,000, 0)`.

### Employee work-income deduction (full-year employee)

Use `I = taxableIncome`, and `days/365` where the implementation later supports partial-year employment:

| I | Annual deduction before day prorating |
| --- | --- |
| `I <= 15,000` | `max(690, 1,955)` → €1,955 for a full-year employee |
| `15,000 < I <= 28,000` | `1,910 + 1,190 × (28,000 − I) / 13,000` |
| `28,000 < I <= 50,000` | `1,910 × (50,000 − I) / 22,000` |
| `I > 50,000` | €0 |

The statutory minimum is €690 and the deduction is day-proportioned; with the prototype’s full-year assumption, €1,955 is higher. The engine should keep this rule parameterized rather than hard-code UI assumptions.

### 2025–27 employee tax relief to decide explicitly

The 2025 tax-return instructions describe a separate “riduzione della pressione fiscale” mechanism, including the pre-existing €1,200 treatment for qualifying lower incomes. It depends on tax capacity, other deductions and other income. It is **not** in the first engine slice unless the product adds the necessary questions; document it as an explicit later decision, not an accidental omission.

## 3. Location configuration

`I` below is taxable income for IRPEF/addizionali. “Progressive” means apply each rate only to its slice, as in `progressiveTax` above. The table uses official MEF 2026 regional records. Municipal records are a distinct annual registry; their absence is a release blocker for a supposedly exact 2026 result.

| City | Regional rule for 2026 | Municipal rule / status |
| --- | --- | --- |
| Venezia (Veneto) | 1.23% flat. The disability concession (0.9% up to €50,000) is excluded by scope. | MEF 2026 municipal lookup for code L736 returned no data. Do not configure a rate until verified from a municipal/MEF publication. |
| Milano (Lombardia) | 1.23% ≤ €28,000; 1.58% €28,000–€50,000; 1.73% > €50,000. | 2026 municipal registry entry was not available. Latest published rule reported by the MEF-derived record: 0.8% flat, exemption through €23,000. Must be revalidated before use. |
| Roma (Lazio) | 1.73% ≤ €28,000; 3.33% > €28,000. €60 regional deduction where I is €28,001–€30,000. | MEF 2026 record was not available. 2025 record: 0.9% flat, exemption through €14,000; revalidate before use. |
| Napoli (Campania) | 1.73% ≤ €15,000; 2.96% €15,000–€28,000; 3.20% €28,000–€50,000; 3.33% > €50,000. If I ≤ €28,000 and at least two children are fiscally dependent, €30 per child, prorated by months and percentage. | 2026 municipal rate was not confirmed in the official lookup during this research. Keep it `unverified`, not a numerical default. |
| Bolzano (Autonomous Province) | 1.23% ≤ €50,000; 1.73% > €50,000. Deduct €430.50 if I ≤ €90,000. For I > €50,000 add `125 × min((I−50,000)/25,000, 1)`, up to €125. Children: €340 each if I ≤ €90,000, pro-rated by months/percentage; note the special age coverage below. | 2026 municipal rate was not confirmed in the official lookup during this research. Keep it `unverified`, not a numerical default. |

### Location data model

```ts
type LocationTaxConfig = {
  taxYear: 2026
  sourceUrl: string
  verifiedAt: string
  regional: { bands: Band[]; deductions: RegionalDeduction[] }
  municipal: { status: 'verified' | 'unverified'; exemption?: Money; bands?: Band[] }
}
```

The UI should disable an “exact 2026” result (or visibly mark it incomplete) whenever `municipal.status !== 'verified'`.

## 4. Children logic

The proposed `0 / 1 / 2 / 3+` control is **not sufficient** for a legally exact calculation.

- National tax deductions for children generally apply only to fiscally dependent children aged **21–29**, and to children aged 30+ with an assessed disability. Children below 21 are instead normally covered by Assegno Unico.
- Eligibility and amount require age, fiscal-dependency status, disability status, months in the year, and the taxpayer’s allocation percentage (often 50% between parents). The employee’s income and the child’s own income are relevant to “a carico”.
- Bolzano’s regional child deduction covers children under 21 and over 30 too within the TUIR family-dependant limits; Campania’s regional child deduction needs the number of fiscally dependent children and month/percentage pro-ration. Therefore city selection also affects the required child data.
- Marital status does not change the base employee-tax formula, but it can change who receives/allocates a child-related deduction and can affect household benefits. It must be collected if allocation is modelled; it can otherwise be excluded with a 100% taxpayer-allocation prototype assumption.

**Recommended first-product choice:** do not let a count change national net salary. Ask “children requiring local child deduction?” only after supporting age band, fiscal-dependency, months and allocation percentage; otherwise state “children and family benefits excluded.” This avoids a misleading output.

### Assegno Unico

Exclude it from net salary. It is an INPS family benefit, not salary and is driven by ISEE, child age, number of children, disability and other household information. The calculator can later link to the INPS simulator, but should not add it to `netAnnual`.

## 5. Confirmed rules vs prototype assumptions

### Confirmed rules/data

- 2026 national IRPEF uses the 23% / 35% / 43% bands above.
- The full-year employee work-income deduction formula above is the current TUIR framework used by 730 instructions.
- INPS sets the 2026 first pensionable-band threshold for the employee 1% additional contribution at €56,224; 2026 general contribution ceiling is €122,295.
- Regional configurations in the table are sourced from the MEF’s official 2026 regional database.
- An employee’s fiscal domicile on 1 January governs local addizionali; this prototype treats city selection as that domicile.

### Prototype assumptions

- Full calendar-year employment (365 days), resident in the selected city on 1 January, one employer and no other income.
- Standard private non-agricultural employee; use 9.19% as an **estimate**, not a universal legal IT-sector rate. The final implementation should present it as a configurable contribution profile and cite the selected CCNL/payroll classification.
- No disability, no special regimes, deductible expenses, tax credits, salary-sacrifice benefits, bonus/premi, welfare, or fringe benefits.
- RAL is pensionable/contribution-bearing pay and has 13 equal annual allocations. A 13th payment changes payment distribution, not the annual tax result under this simplified annual model.
- Tax base for national and local calculations is `RAL − employeeINPS`; actual payroll can differ due to taxable benefits/deductions and rounding.

## 6. Intentionally out of scope

- Multiple jobs/employers, partial year, part-time, apprenticeship, public sector, agricultural/special funds, executives, and CCNL-specific contribution rates.
- Impatriate/returnee regimes, disability allowances, tax credits/deductions beyond employee work income, spouse/other dependent deductions, and tax-return reconciliations.
- Assegno Unico, ISEE, maternity/parental leave, severance (TFR), stock/options, variable pay, overtime, bonuses, welfare/fringe benefits, meal vouchers and reimbursements.
- Actual pay-slip withholding calendars, municipal acconti/saldi, and rounding conventions of a payroll provider.

## 7. Test scenarios (specification only; no engine yet)

Tests must assert each intermediate value and location source status, not just a final net number.

| Case | Input | Assertions |
| --- | --- | --- |
| Low income | RAL €25,000, Venezia, no child data | 23% national band only; 9.19% prototype INPS; municipal result blocked until Venezia source verified. |
| Mid income | RAL €30,000, Roma | IRPEF crosses €28k based on taxable income; Lazio €60 regional deduction only if taxable I is €28,001–€30,000; municipal exact result blocked/revalidated. |
| Boundary | RAL chosen to make taxable I exactly €28,000 | IRPEF and every location bracket obey inclusive upper boundary; work deduction switches formula correctly. |
| €50k boundary | RAL chosen to make taxable I exactly €50,000, Milano | national 43% slice is zero; Lombardy top slice is zero. |
| High income | RAL €75,000, Bolzano, one fully-dependent eligible child | applies 1% extra contribution over €56,224; checks Bolzano base and incremental regional deductions; exact municipal remains blocked without verification. |
| Campania family | RAL yielding I ≤ €28,000, Napoli, two children with explicit 12 months/100% allocation | verifies €60 Campania regional deduction only when the detailed eligibility inputs are present. |
| Invalid family shortcut | RAL €40,000, any city, `children = 3+` only | engine returns family adjustment `notCalculated`, never fabricates a national child credit. |

## 8. Sources

### National tax and employee deductions

- Agenzia delle Entrate, [2026 pre-filled return: employment-income section](https://infoprecompilata.agenziaentrate.gov.it/portale/quadro-c-lavoro-dipendente) — employee deductions, withholding context and the separate treatment-integrativo rules.
- Agenzia delle Entrate, [family dependants](https://infoprecompilata.agenziaentrate.gov.it/portale/it/web/guest/familiari1) — child-deduction age rule.
- Agenzia delle Entrate, [Quadro RC](https://infoprecompilata.agenziaentrate.gov.it/portale/web/guest/quadro-rc) — 2025–27 employment tax-relief context.

### INPS and family benefit

- INPS, [Circular no. 6 of 30 January 2026](https://www.inps.it/it/it/inps-comunica/atti/circolari-messaggi-e-normativa/dettaglio.circolari-e-messaggi.2026.01.circolare-numero-6-del-30-01-2026_15151.html) — €56,224 additional 1% threshold and €122,295 ceiling.
- INPS, [Assegno Unico service page](https://www.inps.it/it/it/dettaglio-scheda.it.schede-servizio-strumento.schede-servizi.assegno-unico-e-universale-per-i-figli-a-carico-55984.assegno-unico-e-universale-per-i-figli-a-carico.html) and [Circular no. 7/2026](https://www.inps.it/it/it/inps-comunica/atti/circolari-messaggi-e-normativa/dettaglio.circolari-e-messaggi.2026.01.circolare-numero-7-del-30-01-2026_15152.html) — AUU eligibility and 2026 parameters.

### Official MEF local-tax registry

- [2026 regional addizionale general list](https://www1.finanze.gov.it/finanze2/dipartimentopolitichefiscali/fiscalitalocale/addregirpef/download/tabella.htm).
- [Veneto 2026](https://www1.finanze.gov.it/finanze2/dipartimentopolitichefiscali/fiscalitalocale/addregirpef/addregirpef.php?reg=21), [Lazio 2026](https://www1.finanze.gov.it/finanze2/dipartimentopolitichefiscali/fiscalitalocale/addregirpef/addregirpef.php?reg=08), [Bolzano 2026](https://www1.finanze.gov.it/finanze2/dipartimentopolitichefiscali/fiscalitalocale/addregirpef/addregirpef.php?reg=03). Query Lombardia and Campania in the same registry by region code 10 and 05 and archive the returned record before implementation.
- [Municipal addizionale registry — Venezia 2026 lookup](https://www1.finanze.gov.it/finanze2/dipartimentopolitichefiscali/fiscalitalocale/nuova_addcomirpef/risultato.htm?cc=L736&lista=1&pagina=veneto.htm&pr=VE&r=1) and [Roma 2026/2025 lookup](https://www1.finanze.gov.it/finanze2/dipartimentopolitichefiscali/fiscalitalocale/nuova_addcomirpef/risultato.htm?anno=9999&cc=H501&cm=&lista=1&pagina=lazio.htm&pr=RM&r=1). These demonstrate why the calculator needs an explicit data-verification status.

## Implementation plan (next stage)

1. Create `src/domain/money.ts`, `src/domain/types.ts`, `src/domain/taxBands.ts`, `src/domain/locationConfig.ts`, and `src/domain/calculateNetSalary.ts` — no React imports.
2. Add table-driven unit tests under `tests/domain/`, including exact thresholds and configuration-source-status tests.
3. Verify and freeze the five municipal 2026 configurations from the MEF/municipal sources; only then enable an exact location total.
4. Add the minimal UI that renders a transparent breakdown and repeats the assumptions/data year beside results.
