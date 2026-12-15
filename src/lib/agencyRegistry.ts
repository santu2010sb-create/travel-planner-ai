import agencyData from '../data/agencies.json'

export type Agency = {
  id: string
  name: string
  city: string
  phone: string
  whatsapp: string
  email: string
  destinationsServed: string[]
  vehicleTypes: string[]
  verified: boolean
  lastUpdated: string
  sample?: boolean
  sampleLabel?: string
}

const knownDestinations = new Set([
  'darjeeling',
  'kalimpong',
  'gangtok',
  'digha',
  'puri',
  'sundarbans',
  'kashmir',
  'andaman',
  'shillong',
  'varanasi',
  'shimla',
  'manali',
  'shantiniketan-bolpur',
  'bishnupur',
  'dooars-lataguri',
  'murshidabad',
  'mayapur-nabadwip',
  'cooch-behar',
])
const knownVehicles = new Set(['sedan', 'innova', 'tempoTraveller'])

export const agencies: Agency[] = agencyData.agencies

export function isValidAgency(value: unknown): value is Agency {
  if (!value || typeof value !== 'object') return false
  const agency = value as Record<string, unknown>
  const validDate =
    typeof agency.lastUpdated === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(agency.lastUpdated) &&
    !Number.isNaN(Date.parse(agency.lastUpdated))

  return (
    typeof agency.id === 'string' &&
    /^[a-z0-9-]+$/.test(agency.id) &&
    typeof agency.name === 'string' &&
    agency.name.trim().length > 0 &&
    typeof agency.city === 'string' &&
    agency.city.trim().length > 0 &&
    typeof agency.phone === 'string' &&
    agency.phone.trim().length > 0 &&
    typeof agency.whatsapp === 'string' &&
    agency.whatsapp.trim().length > 0 &&
    typeof agency.email === 'string' &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(agency.email) &&
    Array.isArray(agency.destinationsServed) &&
    agency.destinationsServed.length > 0 &&
    agency.destinationsServed.every(
      (destination) =>
        typeof destination === 'string' && knownDestinations.has(destination),
    ) &&
    Array.isArray(agency.vehicleTypes) &&
    agency.vehicleTypes.length > 0 &&
    agency.vehicleTypes.every(
      (vehicle) => typeof vehicle === 'string' && knownVehicles.has(vehicle),
    ) &&
    typeof agency.verified === 'boolean' &&
    validDate &&
    (agency.sample !== true ||
      (agency.verified === false &&
        typeof agency.sampleLabel === 'string' &&
        agency.sampleLabel.startsWith('SAMPLE')))
  )
}

export function getAgenciesServingDestination(destination: string): Agency[] {
  const normalizedDestination = destination.toLowerCase().replace(/[^a-z]/g, '')
  const aliases: Record<string, string> = {
    sikkim: 'gangtok',
    gangtoksikkim: 'gangtok',
    andamanislands: 'andaman',
    sundarban: 'sundarbans',
  }
  const destinationKey = aliases[normalizedDestination] ?? normalizedDestination

  return agencies
    .filter(
      (agency) =>
        isValidAgency(agency) &&
        agency.destinationsServed.includes(destinationKey),
    )
    .sort((left, right) => Number(right.verified) - Number(left.verified))
}

export function isRateOutdated(
  lastUpdated: string,
  now: Date = new Date(),
): boolean {
  const updated = new Date(`${lastUpdated}T00:00:00Z`)
  if (Number.isNaN(updated.getTime())) return true
  return now.getTime() - updated.getTime() > 90 * 24 * 60 * 60 * 1000
}
