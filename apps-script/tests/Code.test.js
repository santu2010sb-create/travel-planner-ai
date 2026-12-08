import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import vm from 'node:vm'

const source = readFileSync(new URL('../Code.gs', import.meta.url), 'utf8')
const context = {
  console,
  LockService: {},
  ContentService: {},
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

test(
  'builds prompt with every selected trip preference and estimate provenance',
  () => {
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
  },
)
