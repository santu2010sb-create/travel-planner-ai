import rateData from '../data/rates.json'

export type Range = { low: number; high: number }
export type VehicleKey = keyof typeof rateData.vehicles
export type HotelCategory = 'budget' | 'standard' | 'premium'
export type SeasonKey = keyof typeof rateData.seasonMultipliers
export type CostInput = {
  origin: string
  destination: string
  days: number
  adults: number
  children?: number
  seniors?: number
  youngChildren?: number
  vehicle?: VehicleKey
  hotelCategory?: HotelCategory
  season?: SeasonKey
  budget?: number
}
export type CostLine = { key: string; label: string; amount: Range; seasonAdjusted: boolean }
export type CostEstimate = {
  origin: string
  destination: string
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
  lines: CostLine[]
  subtotal: Range
  buffer: Range
  total: Range
  perPerson: Range
  perDay: Range
  budgetStatus: 'within' | 'tight' | 'over' | 'not-provided'
  rateStatus: 'PLACEHOLDER'
  lastUpdated: string
}

const meta = rateData._meta
const round = (value: number) => Math.round(value)
const multiply = (range: Range, factor: number): Range => ({ low: round(range.low * factor), high: round(range.high * factor) })
const plus = (a: Range, b: Range): Range => ({ low: a.low + b.low, high: a.high + b.high })
const sumRanges = (ranges: Range[]) => ranges.reduce(plus, { low: 0, high: 0 })

export function normalizeDestination(value: string): string | undefined {
  const key = value.trim().toLowerCase().replace(/[^a-z]/g, '')
  const aliases: Record<string, string> = { sikkim: 'gangtok', gangtoksikkim: 'gangtok', andamanislands: 'andaman', sundarban: 'sundarbans' }
  const normalized = aliases[key] ?? key
  return Object.prototype.hasOwnProperty.call(rateData.destinations, normalized) ? normalized : undefined
}

export function normalizeOrigin(value: string): string | undefined {
  const key = value.trim().toLowerCase().replace(/[^a-z]/g, '')
  return key === 'kolkata' || key === 'calcutta' ? 'kolkata' : undefined
}

export function calculateTripCost(input: CostInput): CostEstimate | null {
  const destinationKey = normalizeDestination(input.destination)
  const originKey = normalizeOrigin(input.origin)
  const adults = Math.max(0, Math.floor(input.adults))
  const children = Math.max(0, Math.floor(input.children ?? 0))
  const seniors = Math.max(0, Math.floor(input.seniors ?? 0))
  const travellers = adults + children + seniors
  if (!destinationKey || !originKey || !Number.isFinite(input.days) || !Number.isFinite(travellers) || input.days < 1 || travellers < 1) return null

  const days = Math.floor(input.days)
  const nights = Math.max(0, days - 1)
  const destination = rateData.destinations[destinationKey as keyof typeof rateData.destinations]
  const route = destination.routes[originKey as keyof typeof destination.routes]
  if (!route) return null
  const vehicleKey = input.vehicle ?? 'innova'
  const vehicle = rateData.vehicles[vehicleKey]
  const hotelCategory = input.hotelCategory ?? 'standard'
  const seasonKey = input.season ?? 'normal'
  const season = rateData.seasonMultipliers[seasonKey]
  const childPolicy = meta.childPolicy
  const youngChildren = Math.min(children, Math.max(0, Math.floor(input.youngChildren ?? 0)))
  const otherChildren = children - youngChildren
  const foodUnits = adults + seniors + otherChildren + youngChildren * childPolicy.foodShare
  const hotelUnits = adults + seniors + otherChildren + youngChildren * childPolicy.hotelShare
  const rooms = Math.max(1, Math.ceil(hotelUnits / 2))

  const routeKmRoundTrip = route.carHireRouteApplicable ? route.distanceKmOneWay * 2 : 0
  const localSightseeingKm = destination.dailyKm * days
  const totalKm = routeKmRoundTrip + localSightseeingKm
  const includedKm = vehicle.includedKmPerDay * days
  const extraKm = Math.max(0, totalKm - includedKm)
  const vehicleBase = multiply(vehicle.dayRate, days)
  const driver = multiply(vehicle.driverAllowancePerDay, days)
  const extraKmCost = multiply(vehicle.extraKmRate, extraKm)
  const nightHalt = multiply(vehicle.nightHaltPerNight, nights)
  const car = sumRanges([vehicleBase, driver, extraKmCost, nightHalt])
  const hotelBase = multiply(destination.hotelPerRoomNight[hotelCategory], rooms * nights)
  const food = multiply(destination.foodPerPersonDay, foodUnits * days)
  const intercity = multiply(route.intercityFarePerPersonOneWay, travellers * 2)
  const activities = multiply(destination.activitiesPerPerson, travellers)
  const permits = multiply(destination.permitPerPerson, travellers)
  const localTollParking = multiply(destination.tollParkingPerDay, days)
  const tollParking = plus(localTollParking, route.roundTripToll)

  const lines: CostLine[] = [
    { key: 'intercity', label: 'Intercity transport (round trip, per-person fare)', amount: intercity, seasonAdjusted: false },
    { key: 'car', label: vehicle.label + ' hire incl. route + local km, driver allowance and night halt', amount: car, seasonAdjusted: true },
    { key: 'hotel', label: 'Stay (' + rooms + ' rooms × ' + nights + ' nights)', amount: hotelBase, seasonAdjusted: true },
    { key: 'food', label: 'Food and refreshments (' + foodUnits + ' adult-equivalent shares)', amount: food, seasonAdjusted: false },
    { key: 'activities', label: 'Entry tickets and activities', amount: activities, seasonAdjusted: false },
    { key: 'permits', label: 'Permits / local fees', amount: permits, seasonAdjusted: false },
    { key: 'tollParking', label: 'Round-trip route toll + local toll and parking', amount: tollParking, seasonAdjusted: false },
  ]
  const adjustedLines = lines.map(line => ({
    ...line,
    amount: line.seasonAdjusted
      ? { low: round(line.amount.low * season.low), high: round(line.amount.high * season.high) }
      : line.amount,
  }))
  const subtotal = sumRanges(adjustedLines.map(line => line.amount))
  const buffer = { low: round(subtotal.low * 0.10), high: round(subtotal.high * 0.15) }
  const total = plus(subtotal, buffer)
  const budgetStatus = input.budget === undefined ? 'not-provided' : total.low > input.budget ? 'over' : total.high > input.budget ? 'tight' : 'within'

  return {
    origin: input.origin, destination: destination.label, adults, children, seniors, travellers,
    rooms, nights, vehicle: vehicle.label, totalKm, routeKmRoundTrip, localSightseeingKm, extraKm,
    lines: adjustedLines, subtotal, buffer, total,
    perPerson: { low: round(total.low / travellers), high: round(total.high / travellers) },
    perDay: { low: round(total.low / days), high: round(total.high / days) },
    budgetStatus, rateStatus: 'PLACEHOLDER', lastUpdated: meta.lastUpdated,
  }
}

export const formatINRRange = (range: Range) => {
  const format = (value: number) => '₹' + new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(value)
  return format(range.low) + ' – ' + format(range.high)
}
export const rateMetadata = { ...meta }
