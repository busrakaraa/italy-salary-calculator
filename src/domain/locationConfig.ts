import { euros, money, type Money } from './money'
import type { City, MunicipalTaxStatus, TaxBand } from './types'

export interface RegionalTaxConfig {
  bands: readonly TaxBand[]
  deduction: (taxableIncome: Money) => Money
}

export interface MunicipalTaxConfig {
  status: MunicipalTaxStatus
  exemptionThreshold?: Money
  rateBasisPoints?: number
  sourceUrl?: string
  verifiedAt?: string
}

export interface LocationTaxConfig {
  city: City
  regional: RegionalTaxConfig
  municipal: MunicipalTaxConfig
}

const ZERO_DEDUCTION = (): Money => money(0)

const bolzanoDeduction = (income: Money): Money => {
  if (income > euros(90_000)) return money(0)
  const base = euros(430.5)
  if (income <= euros(50_000)) return base

  const increment = Math.min(income - euros(50_000), euros(25_000))
  return money(base + Math.floor((increment * 12_500 + 1_250_000) / 2_500_000))
}

export const LOCATION_CONFIGS: Readonly<Record<City, LocationTaxConfig>> = {
  venezia: {
    city: 'venezia',
    regional: { bands: [{ upperLimit: null, rateBasisPoints: 123 }], deduction: ZERO_DEDUCTION },
    municipal: {
      status: 'verified',
      exemptionThreshold: euros(10_000),
      rateBasisPoints: 80,
      sourceUrl: 'https://www.comune.venezia.it/it/content/addizionale-comunale-irpef-2026',
      verifiedAt: '2026-08-10',
    },
  },
  milano: {
    city: 'milano',
    regional: {
      bands: [
        { upperLimit: euros(28_000), rateBasisPoints: 123 },
        { upperLimit: euros(50_000), rateBasisPoints: 158 },
        { upperLimit: null, rateBasisPoints: 173 },
      ],
      deduction: ZERO_DEDUCTION,
    },
    municipal: {
      status: 'verified_by_municipality_pending_MEF_2026_registry',
      exemptionThreshold: euros(23_000),
      rateBasisPoints: 80,
      sourceUrl: 'https://www.comune.milano.it/aree-tematiche/tributi/addizionale-comunale-irpef',
      verifiedAt: '2026-08-10',
    },
  },
  roma: {
    city: 'roma',
    regional: {
      bands: [
        { upperLimit: euros(28_000), rateBasisPoints: 173 },
        { upperLimit: null, rateBasisPoints: 333 },
      ],
      deduction: (income) => (income > euros(28_000) && income <= euros(30_000) ? euros(60) : money(0)),
    },
    municipal: {
      status: 'verified_by_municipality_pending_MEF_2026_registry',
      exemptionThreshold: euros(14_000),
      rateBasisPoints: 90,
      sourceUrl: 'https://www.comune.roma.it/web/it/scheda-servizi.page?contentId=INF41403',
      verifiedAt: '2026-08-10',
    },
  },
  napoli: {
    city: 'napoli',
    regional: {
      bands: [
        { upperLimit: euros(15_000), rateBasisPoints: 173 },
        { upperLimit: euros(28_000), rateBasisPoints: 296 },
        { upperLimit: euros(50_000), rateBasisPoints: 320 },
        { upperLimit: null, rateBasisPoints: 333 },
      ],
      deduction: ZERO_DEDUCTION,
    },
    municipal: { status: 'unverified' },
  },
  bolzano: {
    city: 'bolzano',
    regional: {
      bands: [
        { upperLimit: euros(50_000), rateBasisPoints: 123 },
        { upperLimit: null, rateBasisPoints: 173 },
      ],
      deduction: bolzanoDeduction,
    },
    municipal: { status: 'unverified' },
  },
}
