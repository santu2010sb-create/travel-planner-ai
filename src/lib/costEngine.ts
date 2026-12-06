import rateData from '../data/rates.json'
import demoAgencyARates from '../data/rates/demo-agency-a.json'
import demoAgencyBRates from '../data/rates/demo-agency-b.json'
import {
  agencies as agencyRegistry,
  isRateOutdated,
  isValidAgency,
  type Agency,
} from './agencyRegistry'

export type Range = {
  low: number
  high: number
}

export type VehicleKey = keyof typeof rateData.vehicles
export type HotelCategory = 'budget' | 'standard' | 'premium'
export type SeasonKey = keyof typeof rateData.seasonMultipliers
export type TravelMode = 'car-from-origin' | 'public-to-hub'

export type CostInput = {
  origin: string
  destination: string
  days: number
  adults: number
  children?: number
  youngChildren?: number
  seniors?: number
  travelMode: TravelMode
  vehicle?: VehicleKey
  hotelCategory?: HotelCategory
  season?: SeasonKey
  budget?: number
}

export type CostLine = {
  key: string
  amount: Range
  seasonAdjusted: boolean
}

export type CostEstimate = {
  origin: string
  destination: string
  travelMode: TravelMode
  adults: number
  children: number
  seniors: number
  travellers: number
  rooms: number
  nights: number
  vehicle: string
  totalKm: number
  routeKmRoundTrip: number
  localSightseeingKm: number
  extraKm: number
  averageRouteKmPerDay: number
  minimumRouteDays: number
  feasibilityWarning: boolean
  daysTooFewForRoute: boolean
  lines: CostLine[]
  subtotal: Range
  buffer: Range
  total: Range
  perPerson: Range
  perDay: Range
  budgetStatus: 'within' | 'tight' | 'over' | 'not-provided'
  lastUpdated: string
  rateSource: string
  rateUpdatedAt: string
  ratesMayBeOutdated: boolean
  confirmBeforeBooking: true
  rateStatus: 'PLACEHOLDER' | 'AGENCY'
}

export type CostError = {
  error:
    | 'origin-not-supported'
    | 'destination-not-found'
    | 'travel-mode-unavailable'
    | 'agency-not-found'
    | 'agency-invalid'
    | 'agency-not-verified'
    | 'agency-rate-not-found'
    | 'agency-destination-not-found'
    | 'agency-route-not-found'
  supportedOrigins: string[]
}

const meta = rateData._meta

export type AgencyRateData = Omit<typeof rateData, '_meta'> & {
  _meta: typeof rateData._meta & {
    agencyId?: string
    sample?: boolean
    verified?: boolean
  }
}
export type CostDataSources = {
  marketRates: AgencyRateData
  agencies: Agency[]
  agencyRates: Record<string, AgencyRateData>
}

export const defaultCostDataSources: CostDataSources = {
  marketRates: rateData,
  agencies: agencyRegistry,
  agencyRates: {
    'demo-agency-a': demoAgencyARates,
    'demo-agency-b': demoAgencyBRates,
  },
}
const round = (value: number) => Math.round(value)

const multiply = (range: Range, factor: number): Range => ({
  low: round(range.low * factor),
  high: round(range.high * factor),
})

const add = (left: Range, right: Range): Range => ({
  low: left.low + right.low,
  high: left.high + right.high,
})

const sum = (ranges: Range[]) =>
  ranges.reduce(add, {
    low: 0,
    high: 0,
  })

export function normalizeDestination(value: string): string | undefined {
  const key = value
    .trim()
    .toLowerCase()
    .replace(/[^a-z]/g, '')
  const aliases: Record<string, string> = {
    sikkim: 'gangtok',
    gangtoksikkim: 'gangtok',
    andamanislands: 'andaman',
    sundarban: 'sundarbans',
  }
  const normalized = aliases[key] ?? key

  return Object.prototype.hasOwnProperty.call(rateData.destinations, normalized)
    ? normalized
    : undefined
}

export function getSupportedOrigins(): string[] {
  return Array.from(
    new Set(
      Object.keys(rateData.destinations).flatMap((key) =>
        Object.keys(
          rateData.destinations[key as keyof typeof rateData.destinations]
            .routes,
        ),
      ),
    ),
  ).map((key) =>
    key === 'kolkata' ? 'Kolkata' : key.charAt(0).toUpperCase() + key.slice(1),
  )
}

export function normalizeOrigin(value: string): string | undefined {
  const key = value
    .trim()
    .toLowerCase()
    .replace(/[^a-z]/g, '')

  if (key === 'calcutta' && getSupportedOrigins().includes('Kolkata')) {
    return 'kolkata'
  }

  return getSupportedOrigins().some((city) => city.toLowerCase() === key)
    ? key
    : undefined
}

export function applySeasonMultiplier(
  range: Range,
  enabled: boolean,
  season: Range,
): Range {
  return enabled
    ? {
        low: round(range.low * season.low),
        high: round(range.high * season.high),
      }
    : range
}

export function calculateTripCost(
  input: CostInput,
  agencyId?: string,
  sources: CostDataSources = defaultCostDataSources,
): CostEstimate | CostError | null {
  let selectedRates = sources.marketRates
  let rateSource = 'Market reference – placeholder'
  let rateUpdatedAt = selectedRates._meta.lastUpdated
  let ratesMayBeOutdated = isRateOutdated(rateUpdatedAt)

  if (agencyId) {
    const agency = sources.agencies.find((item) => item.id === agencyId)

    if (!agency) {
      return {
        error: 'agency-not-found',
        supportedOrigins: getSupportedOrigins(),
      }
    }
    if (!isValidAgency(agency)) {
      return {
        error: 'agency-invalid',
        supportedOrigins: getSupportedOrigins(),
      }
    }
    if (!agency.verified) {
      return {
        error: 'agency-not-verified',
        supportedOrigins: getSupportedOrigins(),
      }
    }

    const agencyRates = sources.agencyRates[agencyId]
    if (!agencyRates || agencyRates._meta.agencyId !== agencyId) {
      return {
        error: 'agency-rate-not-found',
        supportedOrigins: getSupportedOrigins(),
      }
    }

    selectedRates = agencyRates
    rateUpdatedAt = selectedRates._meta.lastUpdated
    rateSource = `${agency.name} · updated ${rateUpdatedAt}`
    ratesMayBeOutdated = isRateOutdated(rateUpdatedAt)
  }

  const origin = normalizeOrigin(input.origin)

  if (!origin) {
    return {
      error: 'origin-not-supported',
      supportedOrigins: getSupportedOrigins(),
    }
  }

  const destinationKey = normalizeDestination(input.destination)

  if (!destinationKey) {
    return {
      error: 'destination-not-found',
      supportedOrigins: getSupportedOrigins(),
    }
  }

  const adults = Math.max(0, Math.floor(input.adults))
  const children = Math.max(0, Math.floor(input.children ?? 0))
  const seniors = Math.max(0, Math.floor(input.seniors ?? 0))
  const travellers = adults + children + seniors

  if (!Number.isFinite(input.days) || input.days < 1 || travellers < 1) {
    return null
  }

  const days = Math.floor(input.days)
  const nights = Math.max(0, days - 1)
  const destination =
    selectedRates.destinations[
      destinationKey as keyof typeof selectedRates.destinations
    ]
  if (!destination) {
    return {
      error: agencyId
        ? 'agency-destination-not-found'
        : 'destination-not-found',
      supportedOrigins: getSupportedOrigins(),
    }
  }
  const route = destination.routes[origin as keyof typeof destination.routes]

  if (!route) {
    return {
      error: agencyId
        ? 'agency-route-not-found'
        : 'origin-not-supported',
      supportedOrigins: getSupportedOrigins(),
    }
  }

  if (input.travelMode === 'car-from-origin' && !route.carHireRouteApplicable) {
    return {
      error: 'travel-mode-unavailable',
      supportedOrigins: getSupportedOrigins(),
    }
  }

  const vehicle = selectedRates.vehicles[input.vehicle ?? 'innova']
  const season = selectedRates.seasonMultipliers[input.season ?? 'normal']
  const youngChildren = Math.min(
    children,
    Math.max(0, Math.floor(input.youngChildren ?? 0)),
  )
  const foodUnits =
    adults +
    seniors +
    children -
    youngChildren +
    youngChildren * selectedRates._meta.childPolicy.foodShare
  const rooms = Math.max(1, Math.ceil(travellers / 2))

  const routeKmRoundTrip =
    input.travelMode === 'car-from-origin' ? route.distanceKmOneWay * 2 : 0
  const localSightseeingKm = destination.dailyKm * days
  const totalKm = routeKmRoundTrip + localSightseeingKm
  const includedKm = vehicle.includedKmPerDay * days
  const extraKm = Math.max(0, totalKm - includedKm)
  const localExtraKm = Math.max(0, localSightseeingKm - includedKm)

  const car =
    input.travelMode === 'car-from-origin'
      ? sum([
          multiply(vehicle.dayRate, days),
          multiply(vehicle.driverAllowancePerDay, days),
          multiply(vehicle.extraKmRate, extraKm),
          multiply(vehicle.nightHaltPerNight, nights),
        ])
      : sum([
          multiply(vehicle.dayRate, days),
          multiply(vehicle.driverAllowancePerDay, days),
          multiply(vehicle.extraKmRate, localExtraKm),
          multiply(vehicle.nightHaltPerNight, nights),
        ])

  const hotel = multiply(
    destination.hotelPerRoomNight[input.hotelCategory ?? 'standard'],
    rooms * nights,
  )
  const food = multiply(destination.foodPerPersonDay, foodUnits * days)
  const intercity =
    input.travelMode === 'public-to-hub'
      ? multiply(route.intercityFarePerPersonOneWay, travellers * 2)
      : {
          low: 0,
          high: 0,
        }
  const activities = multiply(destination.activitiesPerPerson, travellers)
  const permits = multiply(destination.permitPerPerson, travellers)
  const localToll = multiply(destination.tollParkingPerDay, days)
  const toll =
    input.travelMode === 'car-from-origin'
      ? add(localToll, route.roundTripToll)
      : localToll
  const extraBedPolicy = meta.childPolicy.extraBed
  const extraBed = extraBedPolicy?.enabled
    ? multiply(extraBedPolicy.perNight, youngChildren * nights)
    : {
        low: 0,
        high: 0,
      }

  const lines: CostLine[] = [
    {
      key: 'intercity',
      amount: intercity,
      seasonAdjusted: selectedRates.costLineSeasonAdjusted.intercity,
    },
    {
      key: 'car',
      amount: car,
      seasonAdjusted: rateData.costLineSeasonAdjusted.car,
    },
    {
      key: 'hotel',
      amount: hotel,
      seasonAdjusted: rateData.costLineSeasonAdjusted.hotel,
    },
    {
      key: 'extraBed',
      amount: extraBed,
      seasonAdjusted: rateData.costLineSeasonAdjusted.extraBed,
    },
    {
      key: 'food',
      amount: food,
      seasonAdjusted: rateData.costLineSeasonAdjusted.food,
    },
    {
      key: 'activities',
      amount: activities,
      seasonAdjusted: rateData.costLineSeasonAdjusted.activities,
    },
    {
      key: 'permits',
      amount: permits,
      seasonAdjusted: rateData.costLineSeasonAdjusted.permits,
    },
    {
      key: 'tollParking',
      amount: toll,
      seasonAdjusted: rateData.costLineSeasonAdjusted.tollParking,
    },
  ]

  const adjustedLines = lines.map((line) => ({
    ...line,
    amount: applySeasonMultiplier(line.amount, line.seasonAdjusted, season),
  }))
  const subtotal = sum(adjustedLines.map((line) => line.amount))
  const buffer = {
    low: round(subtotal.low * 0.1),
    high: round(subtotal.high * 0.15),
  }
  const total = add(subtotal, buffer)
  const averageRouteKmPerDay = routeKmRoundTrip / days
  const drivingLimit = selectedRates._meta.drivingKmPerDayLimit
  const minimumRouteDays = Math.ceil(routeKmRoundTrip / drivingLimit)
  const budgetStatus =
    input.budget === undefined
      ? 'not-provided'
      : total.low > input.budget
        ? 'over'
        : total.high > input.budget
          ? 'tight'
          : 'within'

  return {
    origin: input.origin,
    destination: destination.label,
    travelMode: input.travelMode,
    adults,
    children,
    seniors,
    travellers,
    rooms,
    nights,
    vehicle: vehicle.label,
    totalKm,
    routeKmRoundTrip,
    localSightseeingKm,
    extraKm,
    averageRouteKmPerDay,
    minimumRouteDays,
    feasibilityWarning:
      input.travelMode === 'car-from-origin' &&
      averageRouteKmPerDay > drivingLimit,
    daysTooFewForRoute:
      input.travelMode === 'car-from-origin' && days < minimumRouteDays,
    lines: adjustedLines,
    subtotal,
    buffer,
    total,
    perPerson: {
      low: round(total.low / travellers),
      high: round(total.high / travellers),
    },
    perDay: {
      low: round(total.low / days),
      high: round(total.high / days),
    },
    budgetStatus,
    rateStatus: agencyId ? 'AGENCY' : 'PLACEHOLDER',
    lastUpdated: rateUpdatedAt,
    rateSource,
    rateUpdatedAt,
    ratesMayBeOutdated,
    confirmBeforeBooking: true,
  }
}

export const formatINRRange = (range: Range) =>
  '₹' +
  new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: 0,
  }).format(range.low) +
  ' – ₹' +
  new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: 0,
  }).format(range.high)

export const rateMetadata = {
  ...meta,
}
