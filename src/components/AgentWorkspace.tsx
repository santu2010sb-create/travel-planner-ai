import { useEffect, useMemo, useState } from 'react'
import {
  FileText,
  Plus,
  Printer,
  Save,
  Send,
  ShieldCheck,
  Trash2,
} from 'lucide-react'
import type { CostEstimate } from '../lib/costEngine'
import '../agent-workspace.css'

type Language = 'en' | 'bn' | 'hi'
type QuoteLine = { id: number; description: string; amount: string }
type Props = {
  lang: Language
  origin: string
  destination: string
  departureDate: string
  days: number
  travellers: number
  estimate: CostEstimate | null
}
type SavedQuote = {
  reference: string
  savedAt: string
  agencyName: string
  agencyPhone: string
  clientName: string
  clientPhone: string
  clientEmail: string
  origin: string
  destination: string
  departureDate: string
  days: number
  travellers: number
  validUntil: string
  lines: QuoteLine[]
  inclusions: string
  exclusions: string
  terms: string
  verified: boolean
  total: number
}

const copy = {
  en: {
    kicker: 'TRAVEL PROFESSIONAL WORKSPACE',
    title: 'Prepare a client-ready quotation',
    subtitle:
      'Build a clear, itemised offer from your verified supplier rates. Review every amount before sharing.',
    agency: 'Agency / business name',
    agencyPlaceholder: 'Your travel business',
    contact: 'Business contact number',
    client: 'Client name',
    clientPlaceholder: 'Customer full name',
    phone: 'Client WhatsApp / phone',
    email: 'Client email (optional)',
    route: 'Journey',
    date: 'Departure date',
    days: 'Duration',
    people: 'Travellers',
    items: 'Quotation breakdown',
    add: 'Add line',
    description: 'Description',
    amount: 'Amount (₹)',
    total: 'Quotation total',
    includes: 'Inclusions',
    excludes: 'Exclusions',
    terms: 'Terms & special notes',
    validity: 'Quote valid until',
    verified:
      'I have independently checked these prices, supplier availability and travel conditions for the selected dates.',
    save: 'Save draft on this device',
    newQuote: 'New quotation',
    print: 'Print / Save quotation PDF',
    whatsapp: 'Share summary on WhatsApp',
    saved: 'Draft saved on this device.',
    ready:
      'Prices marked as independently verified. Review the printable quotation before sending.',
    safety:
      'This workspace does not fetch live supplier rates or confirm bookings. Enter only rates you have checked. Drafts are stored locally in this browser and are not synced to an account.',
    printTitle: 'TRAVEL QUOTATION',
    prepared: 'Prepared for',
    reference: 'Quote reference',
    valid: 'Valid until',
    disclaimer:
      'Subject to final supplier confirmation, availability and written acceptance. This quotation is not a booking confirmation.',
    noAmount: 'Add at least one priced line to prepare a quotation.',
    clientRequired: 'Enter the client name before preparing a quotation.',
    invalidValidity: 'Choose a quotation validity date that is today or later.',
    savedTitle: 'Recent local drafts',
    none: 'No drafts saved on this device yet.',
    sampleWarning:
      'The app estimate is a placeholder/sample and has not been copied into this quotation. Enter your own verified rates.',
  },
  bn: {
    kicker: 'ট্রাভেল প্রফেশনাল ওয়ার্কস্পেস',
    title: 'গ্রাহকের জন্য কোটেশন তৈরি করুন',
    subtitle:
      'যাচাই করা সাপ্লায়ার রেট দিয়ে পরিষ্কার, item-wise প্রস্তাব তৈরি করুন। পাঠানোর আগে প্রতিটি অঙ্ক পরীক্ষা করুন।',
    agency: 'এজেন্সি / ব্যবসার নাম',
    agencyPlaceholder: 'আপনার ট্রাভেল ব্যবসার নাম',
    contact: 'ব্যবসার যোগাযোগ নম্বর',
    client: 'গ্রাহকের নাম',
    clientPlaceholder: 'গ্রাহকের পুরো নাম',
    phone: 'গ্রাহকের WhatsApp / ফোন',
    email: 'গ্রাহকের ইমেল (ঐচ্ছিক)',
    route: 'যাত্রাপথ',
    date: 'যাত্রার তারিখ',
    days: 'সময়কাল',
    people: 'যাত্রী',
    items: 'কোটেশনের খরচের বিবরণ',
    add: 'নতুন খরচ যোগ',
    description: 'বিবরণ',
    amount: 'টাকা (₹)',
    total: 'মোট কোটেশন',
    includes: 'যা অন্তর্ভুক্ত',
    excludes: 'যা অন্তর্ভুক্ত নয়',
    terms: 'শর্ত ও বিশেষ নোট',
    validity: 'কোটেশন বৈধ থাকবে',
    verified:
      'নির্বাচিত তারিখের জন্য আমি নিজে প্রতিটি মূল্য, সাপ্লায়ারের availability এবং ভ্রমণ-সংক্রান্ত শর্ত যাচাই করেছি।',
    save: 'এই ডিভাইসে Draft সংরক্ষণ',
    newQuote: 'নতুন কোটেশন',
    print: 'কোটেশন Print / PDF',
    whatsapp: 'WhatsApp-এ সারাংশ পাঠান',
    saved: 'এই ডিভাইসে Draft সংরক্ষিত হয়েছে।',
    ready:
      'মূল্যগুলি নিজে যাচাই করা হয়েছে বলে চিহ্নিত করেছেন। পাঠানোর আগে প্রিন্ট কোটেশনটি পরীক্ষা করুন।',
    safety:
      'এই Workspace লাইভ সাপ্লায়ার রেট আনে না বা বুকিং নিশ্চিত করে না। শুধুমাত্র যাচাই করা মূল্য লিখুন। Draft এই Browser-এ থাকবে; কোনো Account-এ Sync হবে না।',
    printTitle: 'ভ্রমণের কোটেশন',
    prepared: 'প্রস্তুত করা হয়েছে',
    reference: 'কোটেশন নম্বর',
    valid: 'বৈধতার শেষ তারিখ',
    disclaimer:
      'সাপ্লায়ারের চূড়ান্ত সম্মতি, availability এবং লিখিত গ্রহণের উপর নির্ভরশীল। এটি বুকিং নিশ্চিতকরণ নয়।',
    noAmount: 'কোটেশন তৈরির জন্য অন্তত একটি খরচের অঙ্ক দিন।',
    clientRequired: 'কোটেশন তৈরির আগে গ্রাহকের নাম লিখুন।',
    invalidValidity: 'কোটেশনের বৈধতার তারিখ আজ অথবা পরের কোনো দিন নির্বাচন করুন।',
    savedTitle: 'সাম্প্রতিক Local Draft',
    none: 'এই ডিভাইসে এখনও কোনো Draft সংরক্ষিত নেই।',
    sampleWarning:
      'অ্যাপের Estimate নমুনা/PLACEHOLDER; সেটি এই কোটেশনে নেওয়া হয়নি। নিজের যাচাই করা মূল্য লিখুন।',
  },
  hi: {
    kicker: 'ट्रैवल प्रोफेशनल वर्कस्पेस',
    title: 'ग्राहक के लिए कोटेशन तैयार करें',
    subtitle:
      'सत्यापित सप्लायर दरों से स्पष्ट, मदवार प्रस्ताव बनाएं। भेजने से पहले हर राशि जाँचें।',
    agency: 'एजेंसी / व्यवसाय का नाम',
    agencyPlaceholder: 'आपका ट्रैवल व्यवसाय',
    contact: 'व्यवसाय संपर्क नंबर',
    client: 'ग्राहक का नाम',
    clientPlaceholder: 'ग्राहक का पूरा नाम',
    phone: 'ग्राहक WhatsApp / फोन',
    email: 'ग्राहक ईमेल (वैकल्पिक)',
    route: 'यात्रा मार्ग',
    date: 'प्रस्थान तिथि',
    days: 'अवधि',
    people: 'यात्री',
    items: 'कोटेशन का विवरण',
    add: 'मद जोड़ें',
    description: 'विवरण',
    amount: 'राशि (₹)',
    total: 'कुल कोटेशन',
    includes: 'शामिल सेवाएँ',
    excludes: 'शामिल नहीं',
    terms: 'शर्तें और विशेष नोट',
    validity: 'कोटेशन की वैधता',
    verified:
      'मैंने चुनी हुई तारीखों के लिए कीमतों, सप्लायर उपलब्धता और यात्रा शर्तों की स्वतंत्र रूप से जाँच की है।',
    save: 'इस डिवाइस पर ड्राफ्ट सेव करें',
    newQuote: 'नया कोटेशन',
    print: 'कोटेशन प्रिंट / PDF',
    whatsapp: 'WhatsApp पर सारांश साझा करें',
    saved: 'ड्राफ्ट इस डिवाइस पर सेव हो गया।',
    ready:
      'कीमतों को स्वतंत्र रूप से सत्यापित चिह्नित किया गया है। भेजने से पहले प्रिंट कोटेशन जाँचें।',
    safety:
      'यह Workspace लाइव सप्लायर दरें नहीं लाता और बुकिंग की पुष्टि नहीं करता। केवल जाँची हुई दरें दर्ज करें। ड्राफ्ट इसी ब्राउज़र में रहेगा, किसी खाते से Sync नहीं होगा।',
    printTitle: 'यात्रा कोटेशन',
    prepared: 'के लिए तैयार',
    reference: 'कोटेशन संदर्भ',
    valid: 'वैधता',
    disclaimer:
      'अंतिम सप्लायर पुष्टि, उपलब्धता और लिखित स्वीकृति के अधीन। यह बुकिंग पुष्टि नहीं है।',
    noAmount: 'कोटेशन बनाने के लिए कम से कम एक मूल्य वाली मद जोड़ें।',
    clientRequired: 'कोटेशन तैयार करने से पहले ग्राहक का नाम दर्ज करें।',
    invalidValidity: 'कोटेशन की वैधता के लिए आज या उसके बाद की तारीख चुनें।',
    savedTitle: 'हाल के स्थानीय ड्राफ्ट',
    none: 'इस डिवाइस पर अभी कोई ड्राफ्ट सेव नहीं है।',
    sampleWarning:
      'ऐप का अनुमान PLACEHOLDER/नमूना है और इस कोटेशन में नहीं जोड़ा गया। अपने सत्यापित मूल्य दर्ज करें।',
  },
}

const today = () => {
  const date = new Date()
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-')
}
const defaultValidity = () => {
  const date = new Date()
  date.setDate(date.getDate() + 7)
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-')
}
const money = (value: number) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(value)

export default function AgentWorkspace({
  lang,
  origin,
  destination,
  departureDate,
  days,
  travellers,
  estimate,
}: Props) {
  const t = copy[lang]
  const [routeSnapshot, setRouteSnapshot] = useState({
    origin,
    destination,
    departureDate,
    days,
    travellers,
  })
  useEffect(() => {
    setRouteSnapshot({ origin, destination, departureDate, days, travellers })
  }, [origin, destination, departureDate, days, travellers])
  const [agencyName, setAgencyName] = useState('')
  const [agencyPhone, setAgencyPhone] = useState('')
  const [clientName, setClientName] = useState('')
  const [clientPhone, setClientPhone] = useState('')
  const [clientEmail, setClientEmail] = useState('')
  const [validUntil, setValidUntil] = useState(defaultValidity)
  const [inclusions, setInclusions] = useState(
    'Accommodation as listed · Local transfers as listed',
  )
  const [exclusions, setExclusions] = useState(
    'Personal expenses · Meals not listed · Entry fees unless specified',
  )
  const [terms, setTerms] = useState(
    'Advance payment and cancellation terms to be confirmed in writing.',
  )
  const [verified, setVerified] = useState(false)
  const [notice, setNotice] = useState('')
  const [reference, setReference] = useState(
    () => `TPA-${today().replace(/-/g, '')}-${String(Date.now()).slice(-5)}`,
  )
  const [lines, setLines] = useState<QuoteLine[]>([
    { id: 1, description: 'Transport / vehicle', amount: '' },
    { id: 2, description: 'Hotel accommodation', amount: '' },
    { id: 3, description: 'Meals & sightseeing', amount: '' },
  ])
  const [recent, setRecent] = useState<SavedQuote[]>(() => {
    try {
      return JSON.parse(
        localStorage.getItem('tpa-agent-quote-drafts') || '[]',
      ) as SavedQuote[]
    } catch {
      return []
    }
  })
  const isSampleEstimate =
    !estimate || estimate.rateStatus === 'PLACEHOLDER' || estimate.agencySample
  const total = useMemo(
    () =>
      lines.reduce(
        (sum, line) => sum + Math.max(0, Number(line.amount) || 0),
        0,
      ),
    [lines],
  )
  const formattedDate = routeSnapshot.departureDate || 'To be confirmed'
  const quoteReference = reference

  const updateLine = (
    id: number,
    key: 'description' | 'amount',
    value: string,
  ) =>
    setLines((current) =>
      current.map((line) =>
        line.id === id ? { ...line, [key]: value } : line,
      ),
    )

  const saveDraft = () => {
    const draft: SavedQuote = {
      reference: quoteReference,
      savedAt: new Date().toISOString(),
      agencyName,
      agencyPhone,
      clientName,
      clientPhone,
      clientEmail,
      origin: routeSnapshot.origin,
      destination: routeSnapshot.destination,
      departureDate: routeSnapshot.departureDate,
      days: routeSnapshot.days,
      travellers: routeSnapshot.travellers,
      validUntil,
      lines,
      inclusions,
      exclusions,
      terms,
      verified,
      total,
    }
    const next = [
      draft,
      ...recent.filter((item) => item.reference !== draft.reference),
    ].slice(0, 8)
    try {
      localStorage.setItem('tpa-agent-quote-drafts', JSON.stringify(next))
      setRecent(next)
      setReference(quoteReference)
      setNotice(t.saved)
    } catch {
      setNotice(
        'Could not save this draft in browser storage. Check device storage settings.',
      )
    }
  }

  const restoreDraft = (draft: SavedQuote) => {
    setReference(draft.reference)
    setRouteSnapshot({
      origin: draft.origin,
      destination: draft.destination,
      departureDate: draft.departureDate,
      days: draft.days,
      travellers: draft.travellers,
    })
    setAgencyName(draft.agencyName)
    setAgencyPhone(draft.agencyPhone)
    setClientName(draft.clientName)
    setClientPhone(draft.clientPhone)
    setClientEmail(draft.clientEmail)
    setValidUntil(draft.validUntil)
    setLines(draft.lines)
    setInclusions(draft.inclusions)
    setExclusions(draft.exclusions)
    setTerms(draft.terms)
    setVerified(draft.verified)
    setNotice(t.saved)
  }

  const startNewQuote = () => {
    setReference(
      `TPA-${today().replace(/-/g, '')}-${String(Date.now()).slice(-5)}`,
    )
    setClientName('')
    setClientPhone('')
    setClientEmail('')
    setValidUntil(defaultValidity())
    setLines([
      { id: Date.now(), description: 'Transport / vehicle', amount: '' },
      { id: Date.now() + 1, description: 'Hotel accommodation', amount: '' },
      { id: Date.now() + 2, description: 'Meals & sightseeing', amount: '' },
    ])
    setVerified(false)
    setNotice('')
  }

  const printQuote = () => {
    if (!clientName.trim()) {
      setNotice(t.clientRequired)
      return
    }
    if (validUntil < today()) {
      setNotice(t.invalidValidity)
      return
    }
    if (!total || !verified) {
      setNotice(!total ? t.noAmount : t.verified)
      return
    }
    setReference(quoteReference)
    document.body.classList.add('agent-quote-print-mode')
    const cleanup = () =>
      document.body.classList.remove('agent-quote-print-mode')
    window.addEventListener('afterprint', cleanup, { once: true })
    window.print()
    setNotice(t.ready)
  }

  const shareWhatsApp = () => {
    if (!clientName.trim()) {
      setNotice(t.clientRequired)
      return
    }
    if (!clientPhone.replace(/\D/g, '')) {
      setNotice(t.phone)
      return
    }
    if (validUntil < today()) {
      setNotice(t.invalidValidity)
      return
    }
    if (!total || !verified) {
      setNotice(!total ? t.noAmount : t.verified)
      return
    }
    const text = [
      `${agencyName || 'Travel quotation'}`,
      `Quote: ${quoteReference}`,
      `Journey: ${routeSnapshot.origin} to ${routeSnapshot.destination}`,
      `Departure: ${formattedDate} · ${routeSnapshot.days} days · ${routeSnapshot.travellers} travellers`,
      `Total: ${money(total)}`,
      `Valid until: ${validUntil}`,
      'Subject to final supplier confirmation. This is not a booking confirmation.',
    ].join('\n')
    const digits = clientPhone.replace(/\D/g, '')
    const url = `https://wa.me/${digits}?text=${encodeURIComponent(text)}`
    window.open(url, '_blank', 'noopener,noreferrer')
  }

  return (
    <section className="agent-workspace section-wrap" id="agent-workspace">
      <div className="agent-workspace-heading">
        <div>
          <div className="kicker">
            <FileText size={14} /> {t.kicker}
          </div>
          <h2>{t.title}</h2>
          <p>{t.subtitle}</p>
        </div>
        <span className="agent-workspace-mark">
          <ShieldCheck size={25} />
        </span>
      </div>
      <div className="agent-workspace-grid">
        <div className="agent-editor">
          <div className="agent-form-grid">
            <label>
              {t.agency}
              <input
                value={agencyName}
                onChange={(e) => setAgencyName(e.target.value)}
                placeholder={t.agencyPlaceholder}
              />
            </label>
            <label>
              {t.contact}
              <input
                value={agencyPhone}
                onChange={(e) => setAgencyPhone(e.target.value)}
                inputMode="tel"
              />
            </label>
            <label>
              {t.client}
              <input
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                placeholder={t.clientPlaceholder}
              />
            </label>
            <label>
              {t.phone}
              <input
                value={clientPhone}
                onChange={(e) => setClientPhone(e.target.value)}
                inputMode="tel"
              />
            </label>
            <label>
              {t.email}
              <input
                value={clientEmail}
                onChange={(e) => setClientEmail(e.target.value)}
                type="email"
              />
            </label>
            <label>
              {t.validity}
              <input
                value={validUntil}
                onChange={(e) => setValidUntil(e.target.value)}
                type="date"
                min={today()}
              />
            </label>
          </div>
          <div className="agent-route-strip">
            <span>{t.route}</span>
            <strong>
              {routeSnapshot.origin} → {routeSnapshot.destination}
            </strong>
            <small>
              {formattedDate} · {routeSnapshot.days} days ·{' '}
              {routeSnapshot.travellers} travellers
            </small>
          </div>
          <div className="agent-lines-heading">
            <h3>{t.items}</h3>
            <button
              type="button"
              onClick={() =>
                setLines((current) => [
                  ...current,
                  { id: Date.now(), description: '', amount: '' },
                ])
              }
            >
              <Plus size={15} /> {t.add}
            </button>
          </div>
          <div className="agent-line-list">
            {lines.map((line) => (
              <div className="agent-line" key={line.id}>
                <label>
                  <span>{t.description}</span>
                  <input
                    value={line.description}
                    onChange={(e) =>
                      updateLine(line.id, 'description', e.target.value)
                    }
                  />
                </label>
                <label>
                  <span>{t.amount}</span>
                  <input
                    value={line.amount}
                    onChange={(e) =>
                      updateLine(line.id, 'amount', e.target.value)
                    }
                    type="number"
                    min="0"
                    step="1"
                    inputMode="decimal"
                  />
                </label>
                <button
                  type="button"
                  aria-label="Remove line"
                  onClick={() =>
                    setLines((current) =>
                      current.filter((item) => item.id !== line.id),
                    )
                  }
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>
          <div className="agent-textareas">
            <label>
              {t.includes}
              <textarea
                rows={2}
                value={inclusions}
                onChange={(e) => setInclusions(e.target.value)}
              />
            </label>
            <label>
              {t.excludes}
              <textarea
                rows={2}
                value={exclusions}
                onChange={(e) => setExclusions(e.target.value)}
              />
            </label>
            <label>
              {t.terms}
              <textarea
                rows={2}
                value={terms}
                onChange={(e) => setTerms(e.target.value)}
              />
            </label>
          </div>
          <label className="agent-verified">
            <input
              type="checkbox"
              checked={verified}
              onChange={(e) => setVerified(e.target.checked)}
            />
            <span>{t.verified}</span>
          </label>
          {notice && (
            <p className="agent-notice" role="status">
              {notice}
            </p>
          )}
          <div className="agent-actions">
            <button
              type="button"
              className="agent-button secondary"
              onClick={startNewQuote}
            >
              <Plus size={16} /> {t.newQuote}
            </button>
            <button
              type="button"
              className="agent-button secondary"
              onClick={saveDraft}
            >
              <Save size={16} /> {t.save}
            </button>
            <button
              type="button"
              className="agent-button primary"
              onClick={printQuote}
            >
              <Printer size={16} /> {t.print}
            </button>
            <button
              type="button"
              className="agent-button whatsapp"
              onClick={shareWhatsApp}
            >
              <Send size={16} /> {t.whatsapp}
            </button>
          </div>
          <p className="agent-safety">
            <ShieldCheck size={15} /> {t.safety}
          </p>
        </div>
        <aside className="agent-preview">
          <div className="agent-preview-top">
            <span>{t.total}</span>
            <strong>{money(total)}</strong>
          </div>
          <p>
            {isSampleEstimate
              ? t.sampleWarning
              : estimate?.ratesMayBeOutdated
                ? 'The calculator rate data may be out of date. Only manually entered and freshly checked prices below are included in this quotation.'
                : 'The calculator preview is separate. Only the manually entered and checked prices below are included in this quotation.'}
          </p>
          <div className="agent-preview-list">
            {lines
              .filter((line) => line.description || line.amount)
              .map((line) => (
                <div key={line.id}>
                  <span>{line.description || '—'}</span>
                  <b>{line.amount ? money(Number(line.amount) || 0) : '—'}</b>
                </div>
              ))}
          </div>
          <div className="agent-recent">
            <h3>{t.savedTitle}</h3>
            {recent.length ? (
              recent.map((item) => (
                <button
                  type="button"
                  key={item.reference}
                  onClick={() => restoreDraft(item)}
                >
                  <b>{item.reference}</b>
                  <span>
                    {item.clientName || '—'} · {item.destination} ·{' '}
                    {money(item.total)}
                  </span>
                </button>
              ))
            ) : (
              <p>{t.none}</p>
            )}
          </div>
        </aside>
      </div>
      <article className="agent-quote-print">
        <header>
          <span>{agencyName || 'Travel Agency'}</span>
          <small>{agencyPhone}</small>
          <h1>{t.printTitle}</h1>
          <p>
            {routeSnapshot.origin} → {routeSnapshot.destination}
          </p>
        </header>
        <div className="agent-print-meta">
          <span>
            <b>{t.reference}</b>
            {quoteReference}
          </span>
          <span>
            <b>{t.prepared}</b>
            {clientName || 'Client'}
          </span>
          <span>
            <b>{t.phone}</b>
            {clientPhone}
          </span>
          <span>
            <b>{t.email}</b>
            {clientEmail || '—'}
          </span>
          <span>
            <b>{t.date}</b>
            {formattedDate}
          </span>
          <span>
            <b>{t.valid}</b>
            {validUntil}
          </span>
          <span>
            <b>{t.people}</b>
            {routeSnapshot.travellers}
          </span>
        </div>
        <h2>{t.items}</h2>
        <table>
          <thead>
            <tr>
              <th>{t.description}</th>
              <th>{t.amount}</th>
            </tr>
          </thead>
          <tbody>
            {lines
              .filter((line) => line.description || line.amount)
              .map((line) => (
                <tr key={line.id}>
                  <td>{line.description}</td>
                  <td>{money(Number(line.amount) || 0)}</td>
                </tr>
              ))}
          </tbody>
          <tfoot>
            <tr>
              <th>{t.total}</th>
              <th>{money(total)}</th>
            </tr>
          </tfoot>
        </table>
        <h2>{t.includes}</h2>
        <p>{inclusions}</p>
        <h2>{t.excludes}</h2>
        <p>{exclusions}</p>
        <h2>{t.terms}</h2>
        <p>{terms}</p>
        <footer>{t.disclaimer}</footer>
      </article>
    </section>
  )
}
