import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import vm from 'node:vm'

const source = readFileSync(new URL('../Code.gs', import.meta.url), 'utf8')
const context = {
  console,
  LockService: {},
  ContentService: {},
  Utilities: {
    formatDate(date, timezone, pattern) {
      if (pattern === 'EEEE')
        return new Intl.DateTimeFormat('en-US', {
          weekday: 'long',
          timeZone: 'UTC',
        }).format(date)
      return date.toISOString().slice(0, 10)
    },
  },
}
vm.createContext(context)
vm.runInContext(source, context)

const validInput = {
  destination: 'Darjeeling',
  origin: 'Kolkata',
  startDate: '2027-01-10',
  days: 5,
  travellers: 4,
  adults: 2,
  children: 1,
  youngChildren: 1,
  seniors: 1,
  budget: 50000,
  vehicle: 'innova',
  hotelCategory: 'standard',
  season: 'normal',
  travelMode: 'public-to-hub',
  style: 'Balanced',
  costEstimate: null,
  language: 'en',
  message: 'Create a family itinerary',
  history: [],
}

test('accepts a complete valid trip payload', () => {
  assert.equal(context.validateInput(validInput), null)
})

test('rejects mismatched passenger totals', () => {
  assert.match(
    context.validateInput({ ...validInput, travellers: 5 }),
    /Traveller totals do not match/,
  )
})

test('rejects unsupported transport and invalid budget', () => {
  assert.match(
    context.validateInput({ ...validInput, travelMode: 'teleport' }),
    /supported travel mode/,
  )
  assert.match(
    context.validateInput({ ...validInput, budget: -1 }),
    /valid total budget/,
  )
})

test('rejects malformed deterministic cost estimate', () => {
  const costEstimate = {
    total: { low: 50000, high: 40000 },
    rateStatus: 'PLACEHOLDER',
    rateSource: 'Market placeholder',
    agencySample: false,
    ratesMayBeOutdated: false,
    lines: [],
  }
  assert.match(
    context.validateInput({ ...validInput, costEstimate }),
    /Cost estimate data is invalid/,
  )
})

test('builds prompt with every selected trip preference and estimate provenance', () => {
  const estimate = {
    total: { low: 45000, high: 60000 },
    perPerson: { low: 11250, high: 15000 },
    rateStatus: 'PLACEHOLDER',
    agencySample: false,
    ratesMayBeOutdated: false,
    rateSource: 'Market reference – placeholder',
    lines: [],
  }
  const prompt = context.buildPrompt_(
    { ...validInput, costEstimate: estimate },
    [],
  )
  assert.match(prompt, /totalBudgetINR/)
  assert.match(prompt, /passengerCounts/)
  assert.match(prompt, /travelMode/)
  assert.match(prompt, /appCostEstimate/)
  assert.match(prompt, /45000/)
})

test('rejects impossible calendar dates', () => {
  assert.match(
    context.validateInput({ ...validInput, startDate: '2027-02-30' }),
    /valid calendar travel date/,
  )
})

test('normalizes Bengali and Hindi destination names before travel research', () => {
  assert.equal(context.canonicalDestinationForResearch_('কালিম্পং'), 'Kalimpong')
  assert.equal(
    context.canonicalDestinationForResearch_('कालिम्पोंग'),
    'Kalimpong',
  )
  assert.equal(context.canonicalDestinationForResearch_('দিঘা'), 'Digha')
  assert.equal(context.canonicalDestinationForResearch_('দীঘা'), 'Digha')
  assert.equal(context.canonicalDestinationForResearch_('दीघा'), 'Digha')
  assert.equal(context.canonicalDestinationForResearch_('পুরী'), 'Puri')
  assert.equal(context.canonicalDestinationForResearch_('पुरी'), 'Puri')
  assert.equal(
    context.canonicalDestinationForResearch_('Darjeeling'),
    'Darjeeling',
  )
  assert.equal(context.canonicalDestinationForResearch_('Shillong'), 'Shillong')
})

test('provides focused Digha and Puri itinerary guardrails', () => {
  const digha = context.getDestinationPlanningNotes_('দিঘা')
  assert.match(digha, /New Digha/)
  assert.match(digha, /Shankarpur/)
  assert.match(digha, /Never promise safe swimming/)

  const puri = context.getDestinationPlanningNotes_('পুরী')
  assert.match(puri, /Shree Jagannath Temple/)
  assert.match(puri, /Konark Sun Temple/)
  assert.match(puri, /Satapada/)
  assert.match(puri, /Do not invent boat fares/)
})

test('provides focused Kalimpong itinerary guardrails', () => {
  const notes = context.getDestinationPlanningNotes_('কালিম্পং')
  assert.match(notes, /Deolo Hill/)
  assert.match(notes, /Zang Dhok Palri Phodang Monastery/)
  assert.match(notes, /never guarantee visibility/)
  assert.match(notes, /Teesta rafting/)
})

test('includes destination-specific notes in the generated AI prompt', () => {
  const dighaPrompt = context.buildPrompt_(
    { ...validInput, destination: 'Digha' },
    [],
  )
  const puriPrompt = context.buildPrompt_(
    { ...validInput, destination: 'Puri' },
    [],
  )
  assert.match(dighaPrompt, /DIGHA \/ DIGHA COASTAL PLAN/)
  assert.match(puriPrompt, /PURI \/ ODISHA COASTAL & HERITAGE PLAN/)
})

test('builds the exact day-by-day calendar with weekdays', () => {
  assert.deepEqual(
    JSON.parse(JSON.stringify(context.buildTripCalendar_('2026-12-18', 3))),
    [
      { day: 1, date: '2026-12-18', weekday: 'Friday' },
      { day: 2, date: '2026-12-19', weekday: 'Saturday' },
      { day: 3, date: '2026-12-20', weekday: 'Sunday' },
    ],
  )
})
