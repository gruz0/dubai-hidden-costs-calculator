import { describe, expect, it } from 'vitest'
import { calculate, fmt, type HiddenCostsInput } from './calculator'

const base: HiddenCostsInput = {
  annualRent: 80000,
  numberOfCheques: 4,
  propertyType: 'apartment',
  hasDistrictCooling: false,
  hasBroker: true,
  brokerPercentage: 5,
  isFurnished: false,
}

describe('calculate', () => {
  it('adds every hidden cost to the first cheque for an unfurnished apartment', () => {
    const result = calculate(base)

    expect(result.firstCheque).toBe(20000)
    expect(result.securityDeposit).toBe(4000)
    expect(result.brokerFee).toBe(4000)
    expect(result.dewaDeposit).toBe(2000)
    expect(result.ejari).toBe(120)
    expect(result.totalUpfront).toBe(30120)
    expect(result.hiddenExtras).toBe(10120)
  })

  it('doubles the security deposit for a furnished property', () => {
    const result = calculate({ ...base, isFurnished: true })

    expect(result.securityDepositRate).toBe(0.1)
    expect(result.securityDeposit).toBe(8000)
  })

  it('charges the villa DEWA and district cooling deposits', () => {
    const result = calculate({ ...base, propertyType: 'villa', hasDistrictCooling: true })

    expect(result.dewaDeposit).toBe(4000)
    expect(result.coolingDeposit).toBe(3000)
  })

  it('drops the broker commission when there is no broker', () => {
    expect(calculate({ ...base, hasBroker: false }).brokerFee).toBe(0)
  })

  it('adds a 5% housing fee spread over twelve months', () => {
    const result = calculate(base)

    expect(result.advertisedMonthly).toBe(6667)
    expect(result.housingFee).toBe(333)
    expect(result.actualMonthly).toBe(7000)
  })

  it('returns zeros for an empty rent', () => {
    const result = calculate({ ...base, annualRent: 0 })

    expect(result.firstCheque).toBe(0)
    expect(result.housingFee).toBe(0)
    expect(result.totalUpfront).toBe(2120)
  })
})

describe('fmt', () => {
  it('groups thousands', () => {
    expect(fmt(30120)).toBe('30,120')
  })
})
