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
    sleep() {},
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

test('accepts the added India destinations and rejects destinations outside the India-first catalogue', () => {
  assert.equal(
    context.validateInput({ ...validInput, destination: 'শিলং' }),
    null,
  )
  assert.equal(
    context.validateInput({ ...validInput, destination: 'वाराणसी' }),
    null,
  )
  assert.match(
    context.validateInput({ ...validInput, destination: 'Bangkok' }),
    /India destinations only/,
  )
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
  assert.equal(context.canonicalDestinationForResearch_('শিলং'), 'Shillong')
  assert.equal(context.canonicalDestinationForResearch_('वाराणसी'), 'Varanasi')
  assert.equal(context.canonicalDestinationForResearch_('শিমলা'), 'Shimla')
  assert.equal(context.canonicalDestinationForResearch_('मनाली'), 'Manali')
  assert.equal(context.canonicalDestinationForResearch_('দিঘা'), 'Digha')
  assert.equal(context.canonicalDestinationForResearch_('দীঘা'), 'Digha')
  assert.equal(context.canonicalDestinationForResearch_('दीघा'), 'Digha')
  assert.equal(context.canonicalDestinationForResearch_('পুরী'), 'Puri')
  assert.equal(context.canonicalDestinationForResearch_('पुरी'), 'Puri')
  assert.equal(
    context.canonicalDestinationForResearch_('Darjeeling'),
    'Darjeeling',
  )
  assert.equal(context.canonicalDestinationForResearch_('কালিম্পং'), 'Kalimpong')
  assert.equal(
    context.canonicalDestinationForResearch_('कालिम्पोंग'),
    'Kalimpong',
  )
  assert.equal(
    context.canonicalDestinationForResearch_('গ্যাংটক / সিকিম'),
    'Gangtok',
  )
  assert.equal(context.canonicalDestinationForResearch_('गंगटोक'), 'Gangtok')
  assert.equal(context.canonicalDestinationForResearch_('সুন্দরবন'), 'Sundarbans')
  assert.equal(context.canonicalDestinationForResearch_('सुंदरबन'), 'Sundarbans')
  assert.equal(context.canonicalDestinationForResearch_('কাশ্মীর'), 'Kashmir')
  assert.equal(context.canonicalDestinationForResearch_('कश्मीर'), 'Kashmir')
  assert.equal(context.canonicalDestinationForResearch_('আন্দামান'), 'Andaman')
  assert.equal(context.canonicalDestinationForResearch_('अंडमान'), 'Andaman')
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

test('enforces Shree Jagannath Temple inside a numbered Puri itinerary day', () => {
  const prompt = context.buildPrompt_(
    { ...validInput, destination: 'Puri' },
    [],
  )
  assert.match(prompt, /MANDATORY PURI ITINERARY ANCHOR/)
  assert.match(prompt, /specific numbered day/)
  const corrected = context.ensureMandatoryDestinationAnchors_(
    'Puri',
    'Day 1: Arrive and relax. Day 2: Visit Puri Beach.',
  )
  assert.match(corrected, /Shree Jagannath Temple/)
  assert.match(corrected, /first full sightseeing day/)
  const alreadyPlanned = context.ensureMandatoryDestinationAnchors_(
    'Puri',
    'Day 2: Visit Shree Jagannath Temple precinct, subject to visitor rules.',
  )
  assert.equal(
    alreadyPlanned,
    'Day 2: Visit Shree Jagannath Temple precinct, subject to visitor rules.',
  )
  assert.equal(
    context.ensureMandatoryDestinationAnchors_('Digha', 'Day 1: Beach visit.'),
    'Day 1: Beach visit.',
  )
})

test('provides destination-specific planning guardrails for all remaining core destinations', () => {
  const kalimpong = context.getDestinationPlanningNotes_('কালিম্পং')
  assert.match(kalimpong, /KALIMPONG HILL-TOWN PLAN/)
  assert.match(kalimpong, /Lava, Loleygaon, Pedong/)
  const gangtok = context.getDestinationPlanningNotes_('गंगटोक')
  assert.match(gangtok, /GANGTOK \/ SIKKIM HIMALAYAN PLAN/)
  assert.match(gangtok, /permits, eligibility, weather, road status/)
  const sundarbans = context.getDestinationPlanningNotes_('সুন্দরবন')
  assert.match(sundarbans, /SUNDARBANS MANGROVE AND BOAT PLAN/)
  assert.match(sundarbans, /Do not promise tiger or other wildlife sightings/)
  const kashmir = context.getDestinationPlanningNotes_('कश्मीर')
  assert.match(kashmir, /KASHMIR VALLEY FLEXIBLE BASE PLAN/)
  assert.match(kashmir, /do not combine both in a single day/)
  const andaman = context.getDestinationPlanningNotes_('अंडमान')
  assert.match(andaman, /ANDAMAN ISLANDS FLIGHT AND FERRY PLAN/)
  assert.match(andaman, /do not calculate or suggest an all-road journey/)
})

test('includes all core destination notes in the AI planning prompt', () => {
  for (const [destination, heading] of [
    ['Gangtok', /GANGTOK \/ SIKKIM HIMALAYAN PLAN/],
    ['Sundarbans', /SUNDARBANS MANGROVE AND BOAT PLAN/],
    ['Kashmir', /KASHMIR VALLEY FLEXIBLE BASE PLAN/],
    ['Andaman', /ANDAMAN ISLANDS FLIGHT AND FERRY PLAN/],
  ]) {
    const prompt = context.buildPrompt_({ ...validInput, destination }, [])
    assert.match(prompt, heading)
  }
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

test('provides destination-specific planning safeguards for the new India destinations', () => {
  const shillong = context.getDestinationPlanningNotes_('শিলং')
  assert.match(shillong, /Sohra|Cherrapunji/)
  const varanasi = context.getDestinationPlanningNotes_('वाराणसी')
  assert.match(varanasi, /Kashi Vishwanath/)
  assert.match(varanasi, /official entry/)
  const shimla = context.getDestinationPlanningNotes_('शिमला')
  assert.match(shimla, /Kalka–Shimla railway/)
  const manali = context.getDestinationPlanningNotes_('মানালি')
  assert.match(manali, /Solang/)
  assert.match(manali, /Do not guarantee snow/)
})

test('retries transient Gemini 503 responses and succeeds when service recovers', () => {
  const statuses = [503, 200]
  const waits = []
  context.Utilities.sleep = (milliseconds) => waits.push(milliseconds)
  context.UrlFetchApp = {
    fetch() {
      const status = statuses.shift()
      return { getResponseCode: () => status }
    },
  }

  const response = context.fetchGeminiWithRetry_('https://example.test', {})
  assert.equal(response.getResponseCode(), 200)
  assert.deepEqual(waits, [1000])
})

test('does not retry non-transient Gemini client errors', () => {
  let calls = 0
  const waits = []
  context.Utilities.sleep = (milliseconds) => waits.push(milliseconds)
  context.UrlFetchApp = {
    fetch() {
      calls += 1
      return { getResponseCode: () => 400 }
    },
  }

  const response = context.fetchGeminiWithRetry_('https://example.test', {})
  assert.equal(response.getResponseCode(), 400)
  assert.equal(calls, 1)
  assert.deepEqual(waits, [])
})

test('stops after three transient Gemini failures', () => {
  let calls = 0
  const waits = []
  context.Utilities.sleep = (milliseconds) => waits.push(milliseconds)
  context.UrlFetchApp = {
    fetch() {
      calls += 1
      return { getResponseCode: () => 503 }
    },
  }

  const response = context.fetchGeminiWithRetry_('https://example.test', {})
  assert.equal(response.getResponseCode(), 503)
  assert.equal(calls, 3)
  assert.deepEqual(waits, [1000, 2000])
})

test('accepts the second West Bengal destination batch and normalizes Bengali/Hindi names', () => {
  for (const [name, canonical] of [
    ['পুরুলিয়া', 'Purulia / Ayodhya Hills'],
    ['अयोध्या पहाड़ियाँ', 'Purulia / Ayodhya Hills'],
    ['মুকুটমণিপুর', 'Mukutmanipur'],
    ['झाड़ग्राम', 'Jhargram'],
    ['বকখালি', 'Bakkhali'],
  ]) {
    assert.equal(context.canonicalDestinationForResearch_(name), canonical)
    assert.equal(
      context.validateInput({ ...validInput, destination: name }),
      null,
    )
  }
})

test('provides planning safeguards for the second West Bengal destination batch', () => {
  assert.match(context.getDestinationPlanningNotes_('পুরুলিয়া'), /Ayodhya Hills/)
  assert.match(
    context.getDestinationPlanningNotes_('মুকুটমণিপুর'),
    /Kangsabati Dam/,
  )
  assert.match(context.getDestinationPlanningNotes_('ঝাড়গ্রাম'), /authorised/)
  assert.match(context.getDestinationPlanningNotes_('বকখালি'), /tides/)
})

test('accepts Goa as an India destination and recognises Bengali/Hindi aliases', () => {
  for (const name of ['Goa', 'গোয়া', 'गोवा']) {
    assert.equal(context.canonicalDestinationForResearch_(name), 'Goa')
    assert.equal(
      context.validateInput({ ...validInput, destination: name }),
      null,
    )
  }
})

test('provides Goa-specific regional routing and beach-safety guardrails', () => {
  const notes = context.getDestinationPlanningNotes_('Goa')
  assert.match(notes, /North Goa/)
  assert.match(notes, /Panaji \/ Old Goa/)
  assert.match(notes, /South Goa/)
  assert.match(notes, /Never promise safe swimming/)
  assert.match(notes, /Dabolim/)
  assert.match(
    context.buildPrompt_({ ...validInput, destination: 'Goa' }, []),
    /GOA COASTAL, HERITAGE AND REGIONAL-CLUSTER PLAN/,
  )
})
