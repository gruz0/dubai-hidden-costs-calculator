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
  dewaConnection: number
  coolingDeposit: number
  totalUpfront: number
  hiddenExtras: number
  housingFee: number
  advertisedMonthly: number
  actualMonthly: number
}

// 2026 Dubai rates, checked in December 2026
const VAT_RATE = 0.05
const DEWA_DEPOSIT_APARTMENT = 2000
const DEWA_DEPOSIT_VILLA = 4000
// Activation (AED 125 for a small meter, 300 for a large one) + 10 registration + 10 knowledge + 10 innovation
export const DEWA_CONNECTION = { apartment: 155, villa: 330 } as const
// Empower (largest provider) deposit: studio AED 1,000 / 1BR AED 1,500 / 2BR AED 2,000 / 3BR+ AED 3,000
export const COOLING_DEPOSIT = {
  apartment: 1500, // mid-range estimate
  villa: 3000,
} as const
// AED 177.75, rounded: 100 registration + 10 knowledge + 10 innovation + 55 service partner fee + 2.75 VAT
// https://dubailand.gov.ae/en/eservices/register-renew-tenancy-contract/
const EJARI_ONLINE = 178
const HOUSING_FEE_RATE = 0.05

export const CHEQUE_OPTIONS = [1, 2, 3, 4, 6, 12] as const
export const BROKER_PERCENTAGE_OPTIONS = [2, 3, 4, 5] as const

/** Commission is a percentage of the annual rent, and VAT is charged on the commission. */
export function brokerFeeWithVat(annualRent: number, percentage: number): number {
  return Math.round(annualRent * (percentage / 100) * (1 + VAT_RATE))
}

export function calculate(input: HiddenCostsInput): HiddenCostsResult {
  const { annualRent, numberOfCheques, propertyType, hasDistrictCooling, hasBroker, brokerPercentage, isFurnished } =
    input

  const firstCheque = Math.round(annualRent / numberOfCheques)
  const securityDepositRate = isFurnished ? 0.1 : 0.05
  const securityDeposit = Math.round(annualRent * securityDepositRate)
  const brokerFee = hasBroker ? brokerFeeWithVat(annualRent, brokerPercentage) : 0
  const ejari = EJARI_ONLINE
  const dewaDeposit = propertyType === 'villa' ? DEWA_DEPOSIT_VILLA : DEWA_DEPOSIT_APARTMENT
  const dewaConnection = DEWA_CONNECTION[propertyType]
  const coolingDeposit = hasDistrictCooling ? COOLING_DEPOSIT[propertyType] : 0

  const totalUpfront = firstCheque + securityDeposit + brokerFee + ejari + dewaDeposit + dewaConnection + coolingDeposit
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
    dewaConnection,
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
