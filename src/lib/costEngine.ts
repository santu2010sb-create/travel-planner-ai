import rateData from '../data/rates.json'

export type Range = { low: number; high: number }
export type VehicleKey = keyof typeof rateData.vehicles
export type HotelCategory = 'budget' | 'standard' | 'premium'
export type SeasonKey = keyof typeof rateData.seasonMultipliers
export type CostInput = {
  destination: string
  days: number
  travellers: number
  vehicle?: VehicleKey
  hotelCategory?: HotelCategory
  season?: SeasonKey
  budget?: number
}
export type CostLine = { key: string; label: string; amount: Range }
export type CostEstimate = {
  destination: string
  rooms: number
  nights: number
  vehicle: string
  totalKm: number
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
const add = (...values: number[]) => values.reduce((sum, value) => sum + value, 0)
const multiply = (range: Range, factor: number): Range => ({ low: round(range.low * factor), high: round(range.high * factor) })
const plus = (a: Range, b: Range): Range => ({ low: a.low + b.low, high: a.high + b.high })
const scale = (range: Range, factor: number): Range => multiply(range, factor)

export function normalizeDestination(value: string): string | undefined {
  const key = value.trim().toLowerCase().replace(/[^a-z]/g, '')
  const aliases: Record<string, string> = { sikkim: 'gangtok', gangtoksikkim: 'gangtok', andamanislands: 'andaman', sundarban: 'sundarbans' }
  const normalized = aliases[key] ?? key
  return Object.prototype.hasOwnProperty.call(rateData.destinations, normalized) ? normalized : undefined
}

export function calculateTripCost(input: CostInput): CostEstimate | null {
  const destinationKey = normalizeDestination(input.destination)
  if (!destinationKey || !Number.isFinite(input.days) || !Number.isFinite(input.travellers) || input.days < 1 || input.travellers < 1) return null
  const days = Math.floor(input.days)
  const travellers = Math.floor(input.travellers)
  const nights = Math.max(0, days - 1)
  const rooms = Math.ceil(travellers / 2)
  const destination = rateData.destinations[destinationKey as keyof typeof rateData.destinations]
  const vehicleKey = input.vehicle ?? 'innova'
  const vehicle = rateData.vehicles[vehicleKey]
  const hotelCategory = input.hotelCategory ?? 'standard'
  const season = rateData.seasonMultipliers[input.season ?? 'normal']
  const totalKm = destination.dailyKm * days
  const includedKm = vehicle.includedKmPerDay * days
  const extraKm = Math.max(0, totalKm - includedKm)
  const vehicleCost = plus(
    scale(vehicle.dayRate, days),
    scale(vehicle.driverAllowancePerDay, days),
  )
  const extraKmCost = scale(vehicle.extraKmRate, extraKm)
  const nightHalt = scale(vehicle.nightHaltPerNight, nights)
  const car = plus(plus(vehicleCost, extraKmCost), nightHalt)
  const hotel = scale(destination.hotelPerRoomNight[hotelCategory], rooms * nights)
  const food = scale(destination.foodPerPersonDay, travellers * days)
  const intercity = scale(destination.intercityPerPerson, travellers)
  const activities = scale(destination.activitiesPerPerson, travellers)
  const permits = scale(destination.permitPerPerson, travellers)
  const tollParking = scale(destination.tollParkingPerDay, days)
  const lines: CostLine[] = [
    { key: 'intercity', label: 'Transport to destination (per-person placeholder)', amount: intercity },
    { key: 'car', label: vehicle.label + ' hire incl. driver allowance and night halt', amount: car },
    { key: 'hotel', label: 'Stay (' + rooms + ' rooms × ' + nights + ' nights)', amount: hotel },
    { key: 'food', label: 'Food and refreshments', amount: food },
    { key: 'activities', label: 'Entry tickets and activities', amount: activities },
    { key: 'permits', label: 'Permits / local fees', amount: permits },
    { key: 'tollParking', label: 'Toll and parking', amount: tollParking },
  ]
  const base = lines.reduce((sum, line) => plus(sum, line.amount), { low: 0, high: 0 })
  const seasonAdjusted = { low: round(base.low * season.low), high: round(base.high * season.high) }
  const buffer = { low: round(seasonAdjusted.low * 0.10), high: round(seasonAdjusted.high * 0.15) }
  const total = plus(seasonAdjusted, buffer)
  const budgetStatus = input.budget === undefined ? 'not-provided' : total.low > input.budget ? 'over' : total.high > input.budget ? 'tight' : 'within'
  return {
    destination: destination.label, rooms, nights, vehicle: vehicle.label, totalKm, lines,
    subtotal: seasonAdjusted, buffer, total,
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
