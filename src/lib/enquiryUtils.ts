export type EnquiryCsvRow = {
  name: string
  phone: string
  destination: string
  travelDate: string
  source: string
  stage: string
  followUpDate?: string
  createdAt: string
}

function csvCell(value: unknown): string {
  let text = String(value ?? '')
  if (/^[\s]*[=+\-@]/.test(text)) text = `'${text}`
  return `"${text.replace(/"/g, '""')}"`
}

export function buildEnquiryCsv(rows: EnquiryCsvRow[]): string {
  const header = [
    'Customer name',
    'Phone',
    'Destination',
    'Travel date',
    'Enquiry source',
    'Stage',
    'Next follow-up',
    'Created at',
  ]
  const records = rows.map((row) => [
    row.name,
    row.phone,
    row.destination,
    row.travelDate,
    row.source,
    row.stage,
    row.followUpDate || '',
    row.createdAt,
  ])
  return [header, ...records]
    .map((record) => record.map(csvCell).join(','))
    .join('\r\n')
}
