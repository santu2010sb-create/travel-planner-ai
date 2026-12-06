import { describe, expect, it } from 'vitest'
import { calculateTripCost, normalizeDestination, normalizeOrigin } from './costEngine'

describe('destination and origin aliases', () => {
  it('normalizes supported destinations and Kolkata aliases', () => {
    expect(normalizeDestination('Gangtok / Sikkim')).toBe('gangtok')
    expect(normalizeDestination('Andaman Islands')).toBe('andaman')
    expect(normalizeOrigin('Kolkata')).toBe('kolkata')
    expect(normalizeOrigin('Calcutta')).toBe('kolkata')
  })
  it('rejects unsupported destinations and origins', () => {
    expect(normalizeDestination('Moon')).toBeUndefined()
    expect(normalizeOrigin('Delhi')).toBeUndefined()
  })
})

describe('route-aware cost calculation', () => {
  it('includes round-trip route distance plus local sightseeing km', () => {
    const result = calculateTripCost({ origin: 'Kolkata', destination: 'Darjeeling', days: 4, adults: 2, vehicle: 'innova' })!
    expect(result.routeKmRoundTrip).toBe(1240)
    expect(result.localSightseeingKm).toBe(280)
    expect(result.totalKm).toBe(1520)
    expect(result.extraKm).toBe(1120)
  })
  it('calculates intercity fare as a round trip for each traveller', () => {
    const result = calculateTripCost({ origin: 'Kolkata', destination: 'Digha', days: 2, adults: 2 })!
    expect(result.lines.find(line => line.key === 'intercity')!.amount).toEqual({ low: 1000, high: 2800 })
  })
  it('adds route toll to local toll and parking', () => {
    const result = calculateTripCost({ origin: 'Kolkata', destination: 'Puri', days: 2, adults: 1 })!
    expect(result.lines.find(line => line.key === 'tollParking')!.amount).toEqual({ low: 1000, high: 2400 })
  })
  it('does not calculate a road hire route for island transfers', () => {
    const result = calculateTripCost({ origin: 'Kolkata', destination: 'Andaman', days: 3, adults: 2 })!
    expect(result.routeKmRoundTrip).toBe(0)
    expect(result.lines.find(line => line.key === 'intercity')!.amount.low).toBeGreaterThan(0)
  })
  it('applies vehicle-specific included km and extra km', () => {
    const result = calculateTripCost({ origin: 'Kolkata', destination: 'Digha', days: 2, adults: 2, vehicle: 'sedan' })!
    expect(result.totalKm).toBe(460)
    expect(result.extraKm).toBe(260)
    expect(result.lines.find(line => line.key === 'car')!.amount.low).toBe(2 * 2200 + 2 * 300 + 260 * 12 + 1 * 250)
  })
})

describe('traveller mix and child share', () => {
  it('calculates room equivalents and reduced food share for a young child', () => {
    const result = calculateTripCost({ origin: 'Kolkata', destination: 'Digha', days: 3, adults: 2, children: 1, seniors: 1, youngChildren: 1 })!
    expect(result.travellers).toBe(4)
    expect(result.rooms).toBe(2)
    expect(result.lines.find(line => line.key === 'food')!.amount.low).toBe(3.5 * 3 * 300)
  })
  it('applies reduced shares only to the configured under-age child count', () => {
    const oneYoung = calculateTripCost({ origin: 'Kolkata', destination: 'Digha', days: 2, adults: 1, children: 2, youngChildren: 1 })!
    const allFull = calculateTripCost({ origin: 'Kolkata', destination: 'Digha', days: 2, adults: 1, children: 2, youngChildren: 0 })!
    expect(oneYoung.lines.find(line => line.key === 'food')!.amount.low).toBeLessThan(allFull.lines.find(line => line.key === 'food')!.amount.low)
    expect(oneYoung.rooms).toBe(2)
  })
})

describe('season multipliers', () => {
  it('adjusts only hotel and car hire lines', () => {
    const normal = calculateTripCost({ origin: 'Kolkata', destination: 'Digha', days: 3, adults: 2, season: 'normal' })!
    const puja = calculateTripCost({ origin: 'Kolkata', destination: 'Digha', days: 3, adults: 2, season: 'puja' })!
    for (const key of ['intercity', 'food', 'activities', 'permits', 'tollParking']) {
      expect(puja.lines.find(line => line.key === key)!.amount).toEqual(normal.lines.find(line => line.key === key)!.amount)
    }
    expect(puja.lines.find(line => line.key === 'hotel')!.amount.low).toBeGreaterThan(normal.lines.find(line => line.key === 'hotel')!.amount.low)
    expect(puja.lines.find(line => line.key === 'car')!.amount.low).toBeGreaterThan(normal.lines.find(line => line.key === 'car')!.amount.low)
  })
})

describe('input validation and budget', () => {
  it('returns null for unsupported route or invalid travellers', () => {
    expect(calculateTripCost({ origin: 'Delhi', destination: 'Puri', days: 3, adults: 2 })).toBeNull()
    expect(calculateTripCost({ origin: 'Kolkata', destination: 'Puri', days: 0, adults: 2 })).toBeNull()
    expect(calculateTripCost({ origin: 'Kolkata', destination: 'Puri', days: 3, adults: 0 })).toBeNull()
  })
  it('returns a low-high total and budget status', () => {
    const result = calculateTripCost({ origin: 'Kolkata', destination: 'Darjeeling', days: 5, adults: 4, vehicle: 'innova', budget: 40000 })!
    expect(result.total.high).toBeGreaterThan(result.total.low)
    expect(result.budgetStatus).toBe('over')
    expect(result.rateStatus).toBe('PLACEHOLDER')
  })
})
