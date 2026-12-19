export interface HiddenCostsInput {
  annualRent: number
  numberOfCheques: number
  propertyType: 'apartment' | 'villa'
  hasDistrictCooling: boolean
  hasBroker: boolean
  brokerPercentage: number
  isFurnished: boolean
}

interface HiddenCostsResult {
  firstCheque: number
  securityDeposit: number
  securityDepositRate: number
  brokerFee: number
  ejari: number
  dewaDeposit: number
  coolingDeposit: number
  totalUpfront: number
  hiddenExtras: number
  housingFee: number
  advertisedMonthly: number
  actualMonthly: number
}

// 2026 Dubai rates
const DEWA_DEPOSIT_APARTMENT = 2000
const DEWA_DEPOSIT_VILLA = 4000
// Empower (largest provider) deposit: studio AED 1,000 / 1BR AED 1,500 / 2BR AED 2,000 / 3BR+ AED 3,000
export const COOLING_DEPOSIT = {
  apartment: 1500, // mid-range estimate
  villa: 3000,
} as const
const EJARI_ONLINE = 120
const HOUSING_FEE_RATE = 0.05

export const CHEQUE_OPTIONS = [1, 2, 3, 4, 6, 12] as const
export const BROKER_PERCENTAGE_OPTIONS = [2, 3, 4, 5] as const

export function calculate(input: HiddenCostsInput): HiddenCostsResult {
  const { annualRent, numberOfCheques, propertyType, hasDistrictCooling, hasBroker, brokerPercentage, isFurnished } =
    input

  const firstCheque = Math.round(annualRent / numberOfCheques)
  const securityDepositRate = isFurnished ? 0.1 : 0.05
  const securityDeposit = Math.round(annualRent * securityDepositRate)
  const brokerFee = hasBroker ? Math.round(annualRent * (brokerPercentage / 100)) : 0
  const ejari = EJARI_ONLINE
  const dewaDeposit = propertyType === 'villa' ? DEWA_DEPOSIT_VILLA : DEWA_DEPOSIT_APARTMENT
  const coolingDeposit = hasDistrictCooling ? COOLING_DEPOSIT[propertyType] : 0

  const totalUpfront = firstCheque + securityDeposit + brokerFee + ejari + dewaDeposit + coolingDeposit
  const hiddenExtras = totalUpfront - firstCheque

  const housingFee = Math.round((annualRent * HOUSING_FEE_RATE) / 12)
  const advertisedMonthly = Math.round(annualRent / 12)
  const actualMonthly = advertisedMonthly + housingFee

  return {
    firstCheque,
    securityDeposit,
    securityDepositRate,
    brokerFee,
    ejari,
    dewaDeposit,
    coolingDeposit,
    totalUpfront,
    hiddenExtras,
    housingFee,
    advertisedMonthly,
    actualMonthly,
  }
}

/** Reads a typed or pasted rent such as "80,000". Empty is 0; anything that is not a number is null. */
export function parseRent(text: string): number | null {
  const digits = text.replace(/[\s,]/g, '')
  if (digits === '') return 0
  return /^\d+(\.\d*)?$/.test(digits) ? Number(digits) : null
}

export function fmt(n: number): string {
  return n.toLocaleString('en-AE')
}
