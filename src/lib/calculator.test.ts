import { describe, expect, it } from 'vitest'
import { calculate, fmt, type HiddenCostsInput, parseRent } from './calculator'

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
    expect(result.brokerFee).toBe(4200)
    expect(result.dewaDeposit).toBe(2000)
    expect(result.dewaConnection).toBe(155)
    expect(result.ejari).toBe(178)
    expect(result.totalUpfront).toBe(30533)
    expect(result.hiddenExtras).toBe(10533)
  })

  it('doubles the security deposit for a furnished property', () => {
    const result = calculate({ ...base, isFurnished: true })

    expect(result.securityDepositRate).toBe(0.1)
    expect(result.securityDeposit).toBe(8000)
  })

  it('charges the villa DEWA and district cooling amounts', () => {
    const result = calculate({ ...base, propertyType: 'villa', hasDistrictCooling: true })

    expect(result.dewaDeposit).toBe(4000)
    expect(result.dewaConnection).toBe(330)
    expect(result.coolingDeposit).toBe(3000)
  })

  it('adds 5% VAT to the broker commission, not to the rent', () => {
    const result = calculate({ ...base, annualRent: 100000, brokerPercentage: 2 })

    expect(result.brokerFee).toBe(2100)
    expect(result.firstCheque).toBe(25000)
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
    expect(result.totalUpfront).toBe(2333)
  })
})

describe('parseRent', () => {
  it('reads plain, grouped and padded numbers', () => {
    expect(parseRent('80000')).toBe(80000)
    expect(parseRent('80,000')).toBe(80000)
    expect(parseRent(' 80 000 ')).toBe(80000)
  })

  it('treats an empty field as no rent', () => {
    expect(parseRent('')).toBe(0)
  })

  it('rejects anything that is not a number', () => {
    expect(parseRent('-5')).toBeNull()
    expect(parseRent('80k')).toBeNull()
    expect(parseRent('AED 80,000')).toBeNull()
  })
})

describe('fmt', () => {
  it('groups thousands', () => {
    expect(fmt(30120)).toBe('30,120')
  })
})
