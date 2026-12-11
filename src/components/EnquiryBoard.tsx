import { useMemo, useState } from 'react'
import { Download, Plus, Search, Trash2, UsersRound } from 'lucide-react'
import { buildEnquiryCsv } from '../lib/enquiryUtils'

type Language = 'en' | 'bn' | 'hi'
type Stage = 'new' | 'contacted' | 'quoted' | 'followup' | 'confirmed' | 'lost'
type Lead = {
  id: string
  name: string
  phone: string
  destination: string
  travelDate: string
  source: string
  stage: Stage
  createdAt: string
  followUpDate?: string
}
type Props = { lang: Language }

const text = {
  en: {
    kicker: 'ENQUIRY PIPELINE',
    title: 'Customer enquiries & follow-ups',
    subtitle:
      'Keep track of new trip enquiries and move each customer through your sales process.',
    name: 'Customer name',
    phone: 'Phone / WhatsApp',
    destination: 'Destination',
    date: 'Travel date',
    followUp: 'Next follow-up',
    source: 'Enquiry source',
    add: 'Add enquiry',
    empty:
      'No enquiries match this view. Add an enquiry or change your filters.',
    stage: 'Stage',
    stages: {
      all: 'All stages',
      new: 'New',
      contacted: 'Contacted',
      quoted: 'Quotation sent',
      followup: 'Follow-up due',
      confirmed: 'Confirmed',
      lost: 'Not converted',
    },
    sources: [
      'WhatsApp',
      'Phone call',
      'Website',
      'Referral',
      'Social media',
      'Walk-in',
    ],
    count: 'Total enquiries',
    due: 'Follow-ups due',
    search: 'Search name, phone or destination',
    export: 'Export CSV',
    local:
      'Enquiries are saved only in this browser on this device. CSV export creates a local copy; records are not uploaded, shared with staff or backed up.',
    required: 'Enter the customer name and a phone number.',
    remove: 'Remove enquiry',
    exportEmpty: 'There are no enquiries to export.',
    exportFailed: 'Could not export enquiries in this browser.',
  },
  bn: {
    kicker: 'এনকোয়ারি পাইপলাইন',
    title: 'গ্রাহকের এনকোয়ারি ও ফলো-আপ',
    subtitle:
      'নতুন ভ্রমণ-সংক্রান্ত এনকোয়ারি থেকে বুকিং নিশ্চিত হওয়া পর্যন্ত প্রতিটি গ্রাহকের অগ্রগতি রাখুন।',
    name: 'গ্রাহকের নাম',
    phone: 'ফোন / WhatsApp',
    destination: 'গন্তব্য',
    date: 'ভ্রমণের তারিখ',
    followUp: 'পরবর্তী ফলো-আপ',
    source: 'এনকোয়ারির মাধ্যম',
    add: 'এনকোয়ারি যোগ করুন',
    empty:
      'এই ফিল্টারে কোনো এনকোয়ারি নেই। নতুন এনকোয়ারি যোগ করুন অথবা ফিল্টার পরিবর্তন করুন।',
    stage: 'অবস্থা',
    stages: {
      all: 'সব অবস্থা',
      new: 'নতুন',
      contacted: 'যোগাযোগ হয়েছে',
      quoted: 'কোটেশন পাঠানো হয়েছে',
      followup: 'ফলো-আপ বাকি',
      confirmed: 'নিশ্চিত',
      lost: 'রূপান্তর হয়নি',
    },
    sources: [
      'WhatsApp',
      'ফোন কল',
      'ওয়েবসাইট',
      'রেফারেল',
      'সোশ্যাল মিডিয়া',
      'সরাসরি',
    ],
    count: 'মোট এনকোয়ারি',
    due: 'ফলো-আপ বাকি',
    search: 'নাম, ফোন অথবা গন্তব্য খুঁজুন',
    export: 'CSV ডাউনলোড',
    local:
      'এনকোয়ারি শুধুমাত্র এই ডিভাইসের এই Browser-এ সংরক্ষিত থাকে। CSV ডাউনলোড স্থানীয় কপি তৈরি করে; তথ্য সার্ভারে আপলোড, কর্মীদের সঙ্গে শেয়ার বা Backup হয় না।',
    required: 'গ্রাহকের নাম এবং ফোন নম্বর লিখুন।',
    remove: 'এনকোয়ারি মুছুন',
    exportEmpty: 'ডাউনলোড করার মতো কোনো এনকোয়ারি নেই।',
    exportFailed: 'এই Browser-এ এনকোয়ারি Export করা যায়নি।',
  },
  hi: {
    kicker: 'पूछताछ पाइपलाइन',
    title: 'ग्राहक पूछताछ और फॉलो-अप',
    subtitle: 'नई यात्रा पूछताछ से बुकिंग पुष्टि तक हर ग्राहक की प्रगति दर्ज करें।',
    name: 'ग्राहक का नाम',
    phone: 'फोन / WhatsApp',
    destination: 'गंतव्य',
    date: 'यात्रा तिथि',
    followUp: 'अगला फॉलो-अप',
    source: 'पूछताछ का माध्यम',
    add: 'पूछताछ जोड़ें',
    empty: 'इस फ़िल्टर में कोई पूछताछ नहीं है। नई पूछताछ जोड़ें या फ़िल्टर बदलें।',
    stage: 'स्थिति',
    stages: {
      all: 'सभी स्थितियाँ',
      new: 'नई',
      contacted: 'संपर्क किया',
      quoted: 'कोटेशन भेजा',
      followup: 'फॉलो-अप बाकी',
      confirmed: 'पुष्ट',
      lost: 'कन्वर्ट नहीं हुई',
    },
    sources: ['WhatsApp', 'फोन कॉल', 'वेबसाइट', 'रेफरल', 'सोशल मीडिया', 'वॉक-इन'],
    count: 'कुल पूछताछ',
    due: 'फॉलो-अप बाकी',
    search: 'नाम, फोन या गंतव्य खोजें',
    export: 'CSV डाउनलोड',
    local:
      'पूछताछ केवल इसी डिवाइस के इस ब्राउज़र में सेव होती है। CSV डाउनलोड एक स्थानीय कॉपी बनाता है; डेटा सर्वर पर अपलोड, कर्मचारियों के साथ साझा या बैकअप नहीं होता।',
    required: 'ग्राहक का नाम और फोन नंबर दर्ज करें।',
    remove: 'पूछताछ हटाएँ',
    exportEmpty: 'एक्सपोर्ट करने के लिए कोई पूछताछ नहीं है।',
    exportFailed: 'इस ब्राउज़र में पूछताछ एक्सपोर्ट नहीं हो सकी।',
  },
}

const stageOrder: Stage[] = [
  'new',
  'contacted',
  'quoted',
  'followup',
  'confirmed',
  'lost',
]
const storageKey = 'tpa-agent-enquiries'

function readLeads(): Lead[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(storageKey) || '[]')
    return Array.isArray(saved) ? saved : []
  } catch {
    return []
  }
}

function todayLocal() {
  const now = new Date()
  return [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, '0'),
    String(now.getDate()).padStart(2, '0'),
  ].join('-')
}

export default function EnquiryBoard({ lang }: Props) {
  const t = text[lang]
  const [leads, setLeads] = useState<Lead[]>(readLeads)
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [destination, setDestination] = useState('')
  const [travelDate, setTravelDate] = useState('')
  const [followUpDate, setFollowUpDate] = useState('')
  const [source, setSource] = useState(t.sources[0])
  const [notice, setNotice] = useState('')
  const [search, setSearch] = useState('')
  const [stageFilter, setStageFilter] = useState<'all' | Stage>('all')

  const today = todayLocal()
  const dueCount = leads.filter((lead) =>
    Boolean(
      lead.followUpDate &&
      lead.followUpDate <= today &&
      lead.stage !== 'confirmed' &&
      lead.stage !== 'lost',
    ),
  ).length

  const visibleLeads = useMemo(() => {
    const query = search.trim().toLocaleLowerCase()
    return leads.filter((lead) => {
      const matchesStage = stageFilter === 'all' || lead.stage === stageFilter
      const matchesSearch =
        !query ||
        [lead.name, lead.phone, lead.destination].some((value) =>
          value.toLocaleLowerCase().includes(query),
        )
      return matchesStage && matchesSearch
    })
  }, [leads, search, stageFilter])

  const persist = (next: Lead[]) => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(next))
      setLeads(next)
      setNotice('')
    } catch {
      setNotice('Could not save in this browser. Check device storage.')
    }
  }

  const addLead = () => {
    if (!name.trim() || !phone.trim()) {
      setNotice(t.required)
      return
    }
    const lead: Lead = {
      id: `lead-${Date.now()}`,
      name: name.trim(),
      phone: phone.trim(),
      destination: destination.trim(),
      travelDate,
      followUpDate,
      source,
      stage: 'new',
      createdAt: new Date().toISOString(),
    }
    persist([lead, ...leads])
    setName('')
    setPhone('')
    setDestination('')
    setTravelDate('')
    setFollowUpDate('')
  }

  const updateStage = (id: string, stage: Stage) =>
    persist(leads.map((lead) => (lead.id === id ? { ...lead, stage } : lead)))

  const updateFollowUp = (id: string, date: string) =>
    persist(
      leads.map((lead) =>
        lead.id === id ? { ...lead, followUpDate: date } : lead,
      ),
    )

  const removeLead = (id: string) =>
    persist(leads.filter((lead) => lead.id !== id))

  const exportCsv = () => {
    if (!leads.length) {
      setNotice(t.exportEmpty)
      return
    }
    try {
      const blob = new Blob(['\uFEFF', buildEnquiryCsv(leads)], {
        type: 'text/csv;charset=utf-8',
      })
      const url = URL.createObjectURL(blob)
      const anchor = document.createElement('a')
      anchor.href = url
      anchor.download = `travel-enquiries-${today}.csv`
      document.body.appendChild(anchor)
      anchor.click()
      anchor.remove()
      URL.revokeObjectURL(url)
      setNotice('')
    } catch {
      setNotice(t.exportFailed)
    }
  }

  return (
    <section className="enquiry-board section-wrap" id="enquiries">
      <div className="enquiry-heading">
        <div>
          <div className="kicker">
            <UsersRound size={14} /> {t.kicker}
          </div>
          <h2>{t.title}</h2>
          <p>{t.subtitle}</p>
        </div>
        <div className="enquiry-metrics">
          <div className="enquiry-count">
            <strong>{leads.length}</strong>
            <span>{t.count}</span>
          </div>
          <div className="enquiry-count follow-up-count">
            <strong>{dueCount}</strong>
            <span>{t.due}</span>
          </div>
        </div>
      </div>

      <div className="enquiry-form">
        <label>
          {t.name}
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoComplete="name"
          />
        </label>
        <label>
          {t.phone}
          <input
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            inputMode="tel"
            autoComplete="tel"
          />
        </label>
        <label>
          {t.destination}
          <input
            value={destination}
            onChange={(e) => setDestination(e.target.value)}
          />
        </label>
        <label>
          {t.date}
          <input
            type="date"
            value={travelDate}
            onChange={(e) => setTravelDate(e.target.value)}
          />
        </label>
        <label>
          {t.followUp}
          <input
            type="date"
            min={today}
            value={followUpDate}
            onChange={(e) => setFollowUpDate(e.target.value)}
          />
        </label>
        <label>
          {t.source}
          <select value={source} onChange={(e) => setSource(e.target.value)}>
            {t.sources.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        </label>
        <button
          type="button"
          className="agent-button primary"
          onClick={addLead}
        >
          <Plus size={16} /> {t.add}
        </button>
      </div>

      <div className="enquiry-toolbar">
        <label className="enquiry-search">
          <Search size={16} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t.search}
            aria-label={t.search}
          />
        </label>
        <label className="enquiry-filter">
          <span>{t.stage}</span>
          <select
            value={stageFilter}
            onChange={(e) => setStageFilter(e.target.value as 'all' | Stage)}
          >
            <option value="all">{t.stages.all}</option>
            {stageOrder.map((stage) => (
              <option key={stage} value={stage}>
                {t.stages[stage]}
              </option>
            ))}
          </select>
        </label>
        <button
          type="button"
          className="agent-button secondary enquiry-export"
          onClick={exportCsv}
        >
          <Download size={15} /> {t.export}
        </button>
      </div>

      {notice && (
        <p className="agent-notice" role="status">
          {notice}
        </p>
      )}
      <div className="enquiry-list">
        {visibleLeads.length ? (
          visibleLeads.map((lead) => (
            <article className="enquiry-row" key={lead.id}>
              <div className="enquiry-customer">
                <strong>{lead.name}</strong>
                <span>{lead.phone}</span>
                <small>
                  {[lead.destination, lead.travelDate, lead.source]
                    .filter(Boolean)
                    .join(' · ')}
                </small>
              </div>
              <label>
                <span>{t.stage}</span>
                <select
                  value={lead.stage}
                  onChange={(e) =>
                    updateStage(lead.id, e.target.value as Stage)
                  }
                >
                  {stageOrder.map((stage) => (
                    <option key={stage} value={stage}>
                      {t.stages[stage]}
                    </option>
                  ))}
                </select>
              </label>
              <label className="enquiry-row-followup">
                <span>{t.followUp}</span>
                <input
                  type="date"
                  min={today}
                  value={lead.followUpDate || ''}
                  onChange={(e) => updateFollowUp(lead.id, e.target.value)}
                  aria-label={`${t.followUp}: ${lead.name}`}
                />
              </label>
              <button
                type="button"
                aria-label={t.remove}
                title={t.remove}
                onClick={() => removeLead(lead.id)}
              >
                <Trash2 size={16} />
              </button>
            </article>
          ))
        ) : (
          <p className="enquiry-empty">{t.empty}</p>
        )}
      </div>
      <p className="agent-safety">
        <UsersRound size={15} /> {t.local}
      </p>
    </section>
  )
}
