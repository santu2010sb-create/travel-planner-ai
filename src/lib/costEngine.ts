import rateData from '../data/rates.json'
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
  averageDrivenKmPerDay: number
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
  agencySample: boolean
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
    | 'agency-does-not-serve-destination'
    | 'agency-does-not-offer-vehicle'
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

const agencyRateModules = import.meta.glob('../data/rates/*.json', {
  eager: true,
}) as Record<string, { default: AgencyRateData }>

const agencyRatesById = Object.values(agencyRateModules).reduce<
  Record<string, AgencyRateData>
>((rates, module) => {
  const agencyId = module.default._meta.agencyId
  if (agencyId) rates[agencyId] = module.default
  return rates
}, {})

export const defaultCostDataSources: CostDataSources = {
  marketRates: rateData,
  agencies: agencyRegistry,
  agencyRates: agencyRatesById,
}

export function getAgencyRateConsistencyIssues(
  sources: CostDataSources = defaultCostDataSources,
): string[] {
  const issues: string[] = []
  const agencyIds = new Set(sources.agencies.map((agency) => agency.id))
  const rateIds = new Set(Object.keys(sources.agencyRates))

  for (const agency of sources.agencies) {
    const rates = sources.agencyRates[agency.id]
    if (!rates) {
      issues.push(`Missing rate file for ${agency.id}`)
      continue
    }
    if (rates._meta.agencyId !== agency.id) {
      issues.push(`Rate file ID mismatch for ${agency.id}`)
    }
    if (
      JSON.stringify([...agency.destinationsServed].sort()) !==
      JSON.stringify(Object.keys(rates.destinations).sort())
    ) {
      issues.push(`Destination mismatch for ${agency.id}`)
    }
    if (
      JSON.stringify([...agency.vehicleTypes].sort()) !==
      JSON.stringify(Object.keys(rates.vehicles).sort())
    ) {
      issues.push(`Vehicle mismatch for ${agency.id}`)
    }
  }

  for (const rateId of rateIds) {
    if (!agencyIds.has(rateId))
      issues.push(`Rate file has no agency: ${rateId}`)
  }

  return issues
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
  const original = value.trim().toLowerCase()
  // Resolve Bengali and Hindi destination names before removing non-Latin characters.
  const scriptAliases: Record<string, string> = {
    শিলং: 'shillong',
    শিমলা: 'shimla',
    মানালি: 'manali',
    বারাণসী: 'varanasi',
    वाराणसी: 'varanasi',
    शिलांग: 'shillong',
    शिमला: 'shimla',
    मनाली: 'manali',
    কালিম্পং: 'kalimpong',
    कालिम्पोंग: 'kalimpong',
    দিঘা: 'digha',
    দীঘা: 'digha',
    পুরী: 'puri',
    পুরি: 'puri',
    দার্জিলিং: 'darjeeling',
    दीघा: 'digha',
    पुरी: 'puri',
    दार्जिलिंग: 'darjeeling',
    গ্যাংটক: 'gangtok',
    'গ্যাংটক / সিকিম': 'gangtok',
    गंगटोक: 'gangtok',
    'गंगटोक / सिक्किम': 'gangtok',
    সুন্দরবন: 'sundarbans',
    सुंदरबन: 'sundarbans',
    কাশ্মীর: 'kashmir',
    कश्मीर: 'kashmir',
    আন্দামান: 'andaman',
    'আন্দামান দ্বীপপুঞ্জ': 'andaman',
    अंडमान: 'andaman',
    'अंडमान द्वीपसमूह': 'andaman',
    শান্তিনিকেতন: 'shantiniketan',
    বোলপুর: 'bolpur',
    বিষ্ণুপুর: 'bishnupur',
    बिष्णुपुर: 'bishnupur',
    ডুয়ার্স: 'dooars',
    লাটাগুড়ি: 'lataguri',
    डुआर्स: 'dooars',
    মুর্শিদাবাদ: 'murshidabad',
    मुर्शिदाबाद: 'murshidabad',
    মায়াপুর: 'mayapur',
    নবদ্বীপ: 'nabadwip',
    मायापुर: 'mayapur',
    কুচবিহার: 'cooch-behar',
    কোচবিহার: 'cooch-behar',
    कूचबिहार: 'cooch-behar',
  }
  const key = (scriptAliases[original] ?? original).replace(/[^a-z]/g, '')
  const aliases: Record<string, string> = {
    sikkim: 'gangtok',
    gangtoksikkim: 'gangtok',
    andamanislands: 'andaman',
    sundarban: 'sundarbans',
    shantiniketan: 'shantiniketan-bolpur',
    bolpur: 'shantiniketan-bolpur',
    mayapur: 'mayapur-nabadwip',
    nabadwip: 'mayapur-nabadwip',
    dooars: 'dooars-lataguri',
    lataguri: 'dooars-lataguri',
    coochbehar: 'cooch-behar',
    purulia: 'purulia-ayodhya-hills',
    ayodhyahills: 'purulia-ayodhya-hills',
    puruliaayodhya: 'purulia-ayodhya-hills',
    mukutmanipur: 'mukutmanipur',
    jhargram: 'jhargram',
    bakkhali: 'bakkhali',
    shantiniketanbolpur: 'shantiniketan-bolpur',
    mayapurnabadwip: 'mayapur-nabadwip',
    dooarslataguri: 'dooars-lataguri',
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
    if (!agency.verified && agency.sample !== true) {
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

  const rawCounts = [
    input.adults,
    input.children ?? 0,
    input.seniors ?? 0,
    input.youngChildren ?? 0,
  ]
  if (
    !Number.isInteger(input.days) ||
    input.days < 1 ||
    input.days > 30 ||
    rawCounts.some((count) => !Number.isInteger(count) || count < 0) ||
    !Number.isFinite(input.budget ?? 0) ||
    (input.budget ?? 0) < 0 ||
    !['car-from-origin', 'public-to-hub'].includes(input.travelMode)
  ) {
    return null
  }

  const adults = input.adults
  const children = input.children ?? 0
  const seniors = input.seniors ?? 0
  const travellers = adults + children + seniors
  if (travellers < 1 || travellers > 20) return null

  const days = input.days
  const nights = Math.max(0, days - 1)
  if (agencyId) {
    const agency = sources.agencies.find((item) => item.id === agencyId)!
    if (!agency.destinationsServed.includes(destinationKey)) {
      return {
        error: 'agency-does-not-serve-destination',
        supportedOrigins: getSupportedOrigins(),
      }
    }
    if (!agency.vehicleTypes.includes(input.vehicle ?? 'innova')) {
      return {
        error: 'agency-does-not-offer-vehicle',
        supportedOrigins: getSupportedOrigins(),
      }
    }
  }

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
      error: agencyId ? 'agency-route-not-found' : 'origin-not-supported',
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
  const hotelCategory = input.hotelCategory ?? 'standard'
  if (
    !vehicle ||
    !season ||
    !['budget', 'standard', 'premium'].includes(hotelCategory)
  ) {
    return null
  }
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
    destination.hotelPerRoomNight[hotelCategory],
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
  const extraBedPolicy = selectedRates._meta.childPolicy.extraBed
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
      seasonAdjusted: selectedRates.costLineSeasonAdjusted.car,
    },
    {
      key: 'hotel',
      amount: hotel,
      seasonAdjusted: selectedRates.costLineSeasonAdjusted.hotel,
    },
    {
      key: 'extraBed',
      amount: extraBed,
      seasonAdjusted: selectedRates.costLineSeasonAdjusted.extraBed,
    },
    {
      key: 'food',
      amount: food,
      seasonAdjusted: selectedRates.costLineSeasonAdjusted.food,
    },
    {
      key: 'activities',
      amount: activities,
      seasonAdjusted: selectedRates.costLineSeasonAdjusted.activities,
    },
    {
      key: 'permits',
      amount: permits,
      seasonAdjusted: selectedRates.costLineSeasonAdjusted.permits,
    },
    {
      key: 'tollParking',
      amount: toll,
      seasonAdjusted: selectedRates.costLineSeasonAdjusted.tollParking,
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
  const averageDrivenKmPerDay = totalKm / days
  const drivingLimit = selectedRates._meta.drivingKmPerDayLimit
  const minimumRouteDays = Math.ceil(totalKm / drivingLimit)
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
    averageDrivenKmPerDay,
    minimumRouteDays,
    feasibilityWarning:
      input.travelMode === 'car-from-origin' &&
      averageDrivenKmPerDay > drivingLimit,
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
    agencySample: Boolean(agencyId && selectedRates._meta.sample),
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
