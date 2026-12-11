import { describe, expect, it } from 'vitest'
import { buildEnquiryCsv } from './enquiryUtils'

describe('buildEnquiryCsv', () => {
  it('exports all enquiry fields with quoted CSV cells', () => {
    const csv = buildEnquiryCsv([
      {
        name: 'Asha Bose',
        phone: '+919876543210',
        destination: 'Darjeeling',
        travelDate: '2027-01-10',
        source: 'WhatsApp',
        stage: 'new',
        followUpDate: '2026-12-12',
        createdAt: '2026-12-11T09:00:00.000Z',
      },
    ])
    expect(csv).toContain('"Asha Bose"')
    expect(csv).toContain('"\'+919876543210"')
    expect(csv).toContain('"Darjeeling"')
    expect(csv).toContain('"2026-12-12"')
  })

  it('escapes quotes and protects spreadsheet formula cells', () => {
    const csv = buildEnquiryCsv([
      {
        name: '=HYPERLINK("https://example.com","open")',
        phone: '+123456',
        destination: 'Puri, Odisha',
        travelDate: '',
        source: 'Walk-in',
        stage: 'new',
        createdAt: '2026-12-11T09:00:00.000Z',
      },
    ])
    expect(csv).toContain("'=HYPERLINK")
    expect(csv).toContain("'+123456")
    expect(csv).toContain('""https://example.com""')
    expect(csv).toContain('"Puri, Odisha"')
  })
})
