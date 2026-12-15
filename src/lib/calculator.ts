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
const COOLING_DEPOSIT_APARTMENT = 1500 // mid-range estimate for apartments
const COOLING_DEPOSIT_VILLA = 3000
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
  const coolingDeposit = hasDistrictCooling
    ? propertyType === 'villa'
      ? COOLING_DEPOSIT_VILLA
      : COOLING_DEPOSIT_APARTMENT
    : 0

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

export function fmt(n: number): string {
  return n.toLocaleString('en-AE')
}
