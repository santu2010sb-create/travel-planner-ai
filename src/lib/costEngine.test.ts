import { describe, expect, it } from 'vitest'
import rateData from '../data/rates.json'
import {
  agencies,
  isRateOutdated,
  isValidAgency,
  type Agency,
} from './agencyRegistry'
import type { CostDataSources } from './costEngine'
import {
  applySeasonMultiplier,
  calculateTripCost,
  getSupportedOrigins,
  normalizeDestination,
  normalizeOrigin,
  defaultCostDataSources,
  getAgencyRateConsistencyIssues,
} from './costEngine'

const calc = (
  overrides: Partial<Parameters<typeof calculateTripCost>[0]> = {},
) =>
  calculateTripCost({
    origin: 'Kolkata',
    destination: 'Digha',
    days: 3,
    adults: 2,
    travelMode: 'public-to-hub',
    ...overrides,
  })

describe('city validation', () => {
  it('supports Kolkata aliases', () => {
    expect(normalizeOrigin('Calcutta')).toBe('kolkata')
    expect(getSupportedOrigins()).toEqual(['Kolkata'])
    expect(normalizeDestination('Gangtok / Sikkim')).toBe('gangtok')
  })

  it('returns unsupported-origin error separately', () => {
    expect(calc({ origin: 'Delhi' })).toMatchObject({
      error: 'origin-not-supported',
      supportedOrigins: ['Kolkata'],
    })
  })

  it('normalizes core destinations in English, Bengali and Hindi', () => {
    const aliases: [string, string][] = [
      ['Gangtok', 'gangtok'],
      ['গ্যাংটক', 'gangtok'],
      ['गंगटोक', 'gangtok'],
      ['Sundarbans', 'sundarbans'],
      ['সুন্দরবন', 'sundarbans'],
      ['सुंदरबन', 'sundarbans'],
      ['Kashmir', 'kashmir'],
      ['কাশ্মীর', 'kashmir'],
      ['कश्मीर', 'kashmir'],
      ['Andaman', 'andaman'],
      ['Shillong', 'shillong'],
      ['শিলং', 'shillong'],
      ['शिलांग', 'shillong'],
      ['Varanasi', 'varanasi'],
      ['বারাণসী', 'varanasi'],
      ['वाराणसी', 'varanasi'],
      ['Shimla', 'shimla'],
      ['শিমলা', 'shimla'],
      ['शिमला', 'shimla'],
      ['Manali', 'manali'],
      ['মানালি', 'manali'],
      ['मनाली', 'manali'],
      ['আন্দামান', 'andaman'],
      ['अंडमान', 'andaman'],
      ['শান্তিনিকেতন', 'shantiniketan-bolpur'],
      ['বিষ্ণুপুর', 'bishnupur'],
      ['ডুয়ার্স', 'dooars-lataguri'],
      ['মুর্শিদাবাদ', 'murshidabad'],
      ['মায়াপুর', 'mayapur-nabadwip'],
      ['কোচবিহার', 'cooch-behar'],
    ]
    for (const [label, expected] of aliases)
      expect(normalizeDestination(label)).toBe(expected)
  })

  it('calculates placeholder estimates for the four added India destinations', () => {
    for (const destination of ['Shillong', 'Varanasi', 'Shimla', 'Manali']) {
      const result = calc({ destination, travelMode: 'public-to-hub' })
      expect(
        result && 'error' in result ? result.error : result?.destination,
      ).toBe(destination)
    }
  })

  it('returns destination-not-found separately', () => {
    expect(calc({ destination: 'Moon' })).toMatchObject({
      error: 'destination-not-found',
    })
  })

  it('normalizes Bengali DiPuDa names for cost estimates', () => {
    expect(normalizeDestination('দিঘা')).toBe('digha')
    expect(normalizeDestination('পুরী')).toBe('puri')
    expect(normalizeDestination('দার্জিলিং')).toBe('darjeeling')

    for (const destination of ['Digha', 'Puri']) {
      const result = calc({ destination, travelMode: 'public-to-hub' })
      if (!result || 'error' in result) {
        throw Error(`${destination} estimate expected`)
      }
      expect(result.destination).toBe(destination)
      expect(result.rateStatus).toBe('PLACEHOLDER')
    }
  })

  it('normalizes Hindi DiPuDa destination names', () => {
    expect(normalizeDestination('दीघा')).toBe('digha')
    expect(normalizeDestination('पुरी')).toBe('puri')
    expect(normalizeDestination('दार्जिलिंग')).toBe('darjeeling')
  })

  it('rejects invalid duration and travellers', () => {
    expect(calc({ days: 0 })).toBeNull()
    expect(calc({ days: 1.5 })).toBeNull()
    expect(calc({ adults: 0 })).toBeNull()
    expect(calc({ children: -1 })).toBeNull()
    expect(calc({ adults: Number.NaN })).toBeNull()
    expect(calc({ vehicle: 'unknown' as never })).toBeNull()
    expect(calc({ hotelCategory: 'unknown' as never })).toBeNull()
  })
})

describe('exclusive travel modes', () => {
  it('whole-route car charges route distance and toll, no per-person intercity fare', () => {
    const result = calc({ travelMode: 'car-from-origin' })!

    if ('error' in result) {
      throw Error(result.error)
    }

    expect(result.routeKmRoundTrip).toBe(370)
    expect(result.totalKm).toBe(505)
    expect(
      result.lines.find((line) => line.key === 'intercity')!.amount,
    ).toEqual({
      low: 0,
      high: 0,
    })
    expect(
      result.lines.find((line) => line.key === 'tollParking')!.amount.low,
    ).toBe(550)
  })

  it('public transfer charges round-trip fares and local car only, no route toll/km', () => {
    const result = calc({ travelMode: 'public-to-hub' })!

    if ('error' in result) {
      throw Error(result.error)
    }

    expect(result.routeKmRoundTrip).toBe(0)
    expect(result.totalKm).toBe(135)
    expect(
      result.lines.find((line) => line.key === 'intercity')!.amount,
    ).toEqual({
      low: 1000,
      high: 2800,
    })
    expect(
      result.lines.find((line) => line.key === 'tollParking')!.amount.low,
    ).toBe(300)
  })

  it('blocks full-route car hire when route is not road applicable', () => {
    expect(
      calc({
        destination: 'Andaman',
        travelMode: 'car-from-origin',
      }),
    ).toMatchObject({
      error: 'travel-mode-unavailable',
    })
  })

  it('calculates extra kilometres using local distance only in public mode', () => {
    const result = calc({
      travelMode: 'public-to-hub',
      days: 2,
      vehicle: 'sedan',
    })!

    if ('error' in result) {
      throw Error(result.error)
    }

    expect(result.totalKm).toBe(90)
    expect(result.extraKm).toBe(0)
  })
})

describe('rooms and child food share', () => {
  it('counts all travellers for two people per room', () => {
    const result = calc({
      adults: 2,
      children: 1,
      seniors: 1,
      youngChildren: 1,
    })!

    if ('error' in result) {
      throw Error(result.error)
    }

    expect(result.travellers).toBe(4)
    expect(result.rooms).toBe(2)
    expect(result.lines.find((line) => line.key === 'food')!.amount.low).toBe(
      3.5 * 3 * 300,
    )
  })

  it('young child reduces food only, not rooms or hotel cost', () => {
    const reduced = calc({
      adults: 1,
      children: 2,
      youngChildren: 1,
    })!
    const full = calc({
      adults: 1,
      children: 2,
      youngChildren: 0,
    })!

    if ('error' in reduced || 'error' in full) {
      throw Error('estimate expected')
    }

    expect(reduced.rooms).toBe(2)
    expect(full.rooms).toBe(2)
    expect(
      reduced.lines.find((line) => line.key === 'food')!.amount.low,
    ).toBeLessThan(full.lines.find((line) => line.key === 'food')!.amount.low)
    expect(reduced.lines.find((line) => line.key === 'hotel')!.amount).toEqual(
      full.lines.find((line) => line.key === 'hotel')!.amount,
    )
  })

  it('has optional extra bed disabled by default', () => {
    const result = calc({
      children: 1,
      youngChildren: 1,
    })!

    if ('error' in result) {
      throw Error(result.error)
    }

    expect(
      result.lines.find((line) => line.key === 'extraBed')!.amount,
    ).toEqual({
      low: 0,
      high: 0,
    })
  })
})

describe('route feasibility', () => {
  it('uses the configurable driving limit for warnings and minimum days', () => {
    const result = calc({
      destination: 'Darjeeling',
      travelMode: 'car-from-origin',
      days: 2,
    })!

    if ('error' in result) {
      throw Error(result.error)
    }

    expect(rateData._meta.drivingKmPerDayLimit).toBe(500)
    expect(result.averageDrivenKmPerDay).toBe(690)
    expect(result.feasibilityWarning).toBe(true)
    expect(result.daysTooFewForRoute).toBe(true)
  })

  it('does not issue route-driving warning for public transfer mode', () => {
    const result = calc({
      destination: 'Darjeeling',
      travelMode: 'public-to-hub',
      days: 2,
    })!

    if ('error' in result) {
      throw Error(result.error)
    }

    expect(result.feasibilityWarning).toBe(false)
    expect(result.daysTooFewForRoute).toBe(false)
  })
})

describe('seasonal adjustment settings', () => {
  it('keeps intercity fares unadjusted by default', () => {
    const result = calc({
      season: 'puja',
      travelMode: 'public-to-hub',
    })!

    if ('error' in result) {
      throw Error(result.error)
    }

    expect(rateData.costLineSeasonAdjusted.intercity).toBe(false)
    expect(
      result.lines.find((line) => line.key === 'intercity')!.seasonAdjusted,
    ).toBe(false)
    expect(
      result.lines.find((line) => line.key === 'intercity')!.amount,
    ).toEqual({
      low: 1000,
      high: 2800,
    })
  })

  it('supports enabling the season multiplier for a selected line', () => {
    expect(
      applySeasonMultiplier(
        {
          low: 1000,
          high: 2000,
        },
        true,
        {
          low: 1.2,
          high: 1.5,
        },
      ),
    ).toEqual({
      low: 1200,
      high: 3000,
    })
  })

  it('leaves a line unchanged when its season adjustment is disabled', () => {
    const amount = {
      low: 1000,
      high: 2000,
    }

    expect(
      applySeasonMultiplier(amount, false, {
        low: 1.2,
        high: 1.5,
      }),
    ).toBe(amount)
  })

  it('keeps all calculated outputs marked PLACEHOLDER', () => {
    const result = calc({
      travelMode: 'public-to-hub',
    })!

    if ('error' in result) {
      throw Error(result.error)
    }

    expect(result.rateStatus).toBe('PLACEHOLDER')
  })
})

describe('agency rate source selection', () => {
  const verifiedAgency: Agency = {
    id: 'verified-demo-test',
    name: 'Verified Test Agency',
    city: 'Test City',
    phone: '+91-11111-11111',
    whatsapp: '+91-11111-11111',
    email: 'test@example.invalid',
    destinationsServed: ['digha'],
    vehicleTypes: ['sedan', 'innova'],
    verified: true,
    lastUpdated: '2026-12-06',
  }
  const agencyRates = {
    ...rateData,
    _meta: {
      ...rateData._meta,
      agencyId: 'verified-demo-test',
      lastUpdated: '2026-12-06',
    },
    destinations: { digha: rateData.destinations.digha },
  } as unknown as typeof rateData
  const sources: CostDataSources = {
    ...defaultCostDataSources,
    agencies: [verifiedAgency],
    agencyRates: { 'verified-demo-test': agencyRates },
  }

  it('checks registry and rate file consistency', () => {
    expect(getAgencyRateConsistencyIssues()).toEqual([])
  })

  it('uses market reference when no agency is selected', () => {
    const result = calc()
    if (!result || 'error' in result) throw Error('estimate expected')
    expect(result.rateSource).toBe('Market reference – placeholder')
    expect(result.rateStatus).toBe('PLACEHOLDER')
    expect(result.confirmBeforeBooking).toBe(true)
  })

  it('allows sample agencies to calculate and labels the result as sample', () => {
    const result = calculateTripCost(
      {
        origin: 'Kolkata',
        destination: 'Digha',
        days: 3,
        adults: 2,
        travelMode: 'public-to-hub',
      },
      'demo-agency-a',
    )
    if (!result || 'error' in result) throw Error('sample estimate expected')
    expect(result.agencySample).toBe(true)
  })

  it('rejects agency destinations and vehicles outside its profile', () => {
    expect(
      calculateTripCost(
        {
          origin: 'Kolkata',
          destination: 'Darjeeling',
          days: 3,
          adults: 2,
          travelMode: 'public-to-hub',
        },
        'demo-agency-b',
      ),
    ).toMatchObject({ error: 'agency-does-not-serve-destination' })
    expect(
      calculateTripCost(
        {
          origin: 'Kolkata',
          destination: 'Digha',
          days: 3,
          adults: 2,
          travelMode: 'public-to-hub',
          vehicle: 'tempoTraveller',
        },
        'demo-agency-b',
      ),
    ).toMatchObject({ error: 'agency-does-not-offer-vehicle' })
  })

  it('uses the selected verified agency rates', () => {
    const result = calculateTripCost(
      {
        origin: 'Kolkata',
        destination: 'Digha',
        days: 3,
        adults: 2,
        travelMode: 'public-to-hub',
      },
      'verified-demo-test',
      sources,
    )
    if (!result || 'error' in result) throw Error('agency estimate expected')
    expect(result.rateSource).toBe('Verified Test Agency · updated 2026-12-06')
    expect(result.rateStatus).toBe('AGENCY')
    expect(result.agencySample).toBe(false)
  })

  it('rejects a destination the agency does not serve', () => {
    const result = calculateTripCost(
      {
        origin: 'Kolkata',
        destination: 'Darjeeling',
        days: 3,
        adults: 2,
        travelMode: 'public-to-hub',
      },
      'verified-demo-test',
      sources,
    )
    expect(result).toMatchObject({
      error: 'agency-does-not-serve-destination',
    })
  })

  it('does not silently fall back when a served destination has no rate data', () => {
    const ratesWithoutDigha = structuredClone(agencyRates)
    delete (
      ratesWithoutDigha.destinations as Partial<typeof agencyRates.destinations>
    ).digha

    const sourcesWithoutDighaRates: CostDataSources = {
      ...sources,
      agencyRates: {
        'verified-demo-test': ratesWithoutDigha,
      },
    }

    const result = calculateTripCost(
      {
        origin: 'Kolkata',
        destination: 'Digha',
        days: 3,
        adults: 2,
        travelMode: 'public-to-hub',
      },
      'verified-demo-test',
      sourcesWithoutDighaRates,
    )
    expect(result).toMatchObject({
      error: 'agency-destination-not-found',
    })
  })

  it('rejects unknown, unverified and malformed agencies', () => {
    expect(calc()).not.toBeNull()
    const unverifiedAgency = {
      ...verifiedAgency,
      id: 'unverified-test-agency',
      verified: false,
    }
    const unverifiedSources: CostDataSources = {
      ...sources,
      agencies: [unverifiedAgency],
      agencyRates: {
        'unverified-test-agency': {
          ...agencyRates,
          _meta: {
            ...agencyRates._meta,
            agencyId: 'unverified-test-agency',
          },
        },
      },
    }
    expect(
      calculateTripCost(
        {
          origin: 'Kolkata',
          destination: 'Digha',
          days: 3,
          adults: 2,
          travelMode: 'public-to-hub',
        },
        'unverified-test-agency',
        unverifiedSources,
      ),
    ).toMatchObject({ error: 'agency-not-verified' })
    expect(
      calculateTripCost(
        {
          origin: 'Kolkata',
          destination: 'Digha',
          days: 3,
          adults: 2,
          travelMode: 'public-to-hub',
        },
        'missing-agency',
        sources,
      ),
    ).toMatchObject({ error: 'agency-not-found' })
    expect(agencies.every((agency) => agency.sample && !agency.verified)).toBe(
      true,
    )
    expect(
      isValidAgency({
        ...verifiedAgency,
        destinationsServed: ['unknown-place'],
      }),
    ).toBe(false)
    expect(isValidAgency({ ...verifiedAgency, verified: 'yes' })).toBe(false)
    expect(isValidAgency({ ...verifiedAgency, sample: true })).toBe(false)
  })

  it('warns when rates are more than 90 days old', () => {
    expect(isRateOutdated('2026-01-01', new Date('2026-04-02T00:00:00Z'))).toBe(
      true,
    )
    expect(isRateOutdated('2026-03-01', new Date('2026-04-02T00:00:00Z'))).toBe(
      false,
    )
    const oldRates = {
      ...agencyRates,
      _meta: { ...agencyRates._meta, lastUpdated: '2026-01-01' },
    }
    const oldSources: CostDataSources = {
      ...sources,
      agencyRates: { 'verified-demo-test': oldRates },
    }
    const result = calculateTripCost(
      {
        origin: 'Kolkata',
        destination: 'Digha',
        days: 3,
        adults: 2,
        travelMode: 'public-to-hub',
      },
      'verified-demo-test',
      oldSources,
    )
    if (!result || 'error' in result) throw Error('agency estimate expected')
    expect(result.ratesMayBeOutdated).toBe(true)
  })
})

describe('Goa expansion release gate', () => {
  it('does not invent a Goa cost estimate before route and rate data are verified', () => {
    const result = calculateTripCost(
      {
        origin: 'Kolkata',
        destination: 'Goa',
        days: 4,
        adults: 2,
        travelMode: 'public-to-hub',
      },
    )
    expect(result).toMatchObject({ error: 'destination-not-found' })
  })
})
