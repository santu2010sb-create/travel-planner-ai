import { describe, expect, it } from 'vitest'
import { calculateTripCost, normalizeDestination } from './costEngine'

describe('normalizeDestination', () => {
  it('supports Sikkim and destination aliases', () => {
    expect(normalizeDestination('Gangtok / Sikkim')).toBe('gangtok')
    expect(normalizeDestination('Andaman Islands')).toBe('andaman')
  })
  it('returns undefined for unknown destinations', () => {
    expect(normalizeDestination('Moon')).toBeUndefined()
  })
})

describe('calculateTripCost', () => {
  it('calculates a positive low-high range and per-person/day amounts', () => {
    const result = calculateTripCost({ destination: 'Darjeeling', days: 5, travellers: 4, vehicle: 'innova', budget: 40000 })
    expect(result).not.toBeNull()
    expect(result!.total.low).toBeGreaterThan(0)
    expect(result!.total.high).toBeGreaterThan(result!.total.low)
    expect(result!.perPerson.low).toBe(Math.round(result!.total.low / 4))
    expect(result!.perDay.high).toBe(Math.round(result!.total.high / 5))
    expect(result!.budgetStatus).toBe('over')
    expect(result!.rateStatus).toBe('PLACEHOLDER')
  })
  it('accounts for extra kilometres and returns null for invalid inputs', () => {
    const standard = calculateTripCost({ destination: 'Digha', days: 2, travellers: 2, vehicle: 'sedan' })
    const large = calculateTripCost({ destination: 'Digha', days: 2, travellers: 2, vehicle: 'tempoTraveller' })
    expect(large!.total.low).toBeGreaterThan(standard!.total.low)
    expect(calculateTripCost({ destination: 'Unknown', days: 3, travellers: 2 })).toBeNull()
    expect(calculateTripCost({ destination: 'Puri', days: 0, travellers: 2 })).toBeNull()
  })
})