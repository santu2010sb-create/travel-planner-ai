import { useState } from 'react'
import { Plus, Trash2, UsersRound } from 'lucide-react'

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
    source: 'Enquiry source',
    add: 'Add enquiry',
    empty: 'No enquiries yet. Add your first customer enquiry above.',
    stage: 'Stage',
    stages: {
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
    local:
      'Enquiries are saved only in this browser on this device. They are not uploaded, shared with staff or backed up.',
    required: 'Enter the customer name and a phone number.',
    remove: 'Remove enquiry',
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
    source: 'এনকোয়ারির মাধ্যম',
    add: 'এনকোয়ারি যোগ করুন',
    empty: 'এখনও কোনো এনকোয়ারি নেই। প্রথম গ্রাহকের তথ্য যোগ করুন।',
    stage: 'অবস্থা',
    stages: {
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
    local:
      'এনকোয়ারি শুধুমাত্র এই ডিভাইসের এই Browser-এ সংরক্ষিত থাকে। সার্ভারে আপলোড, কর্মীদের সঙ্গে শেয়ার বা Backup হয় না।',
    required: 'গ্রাহকের নাম এবং ফোন নম্বর লিখুন।',
    remove: 'এনকোয়ারি মুছুন',
  },
  hi: {
    kicker: 'पूछताछ पाइपलाइन',
    title: 'ग्राहक पूछताछ और फॉलो-अप',
    subtitle: 'नई यात्रा पूछताछ से बुकिंग पुष्टि तक हर ग्राहक की प्रगति दर्ज करें।',
    name: 'ग्राहक का नाम',
    phone: 'फोन / WhatsApp',
    destination: 'गंतव्य',
    date: 'यात्रा तिथि',
    source: 'पूछताछ का माध्यम',
    add: 'पूछताछ जोड़ें',
    empty: 'अभी कोई पूछताछ नहीं है। पहली ग्राहक पूछताछ जोड़ें।',
    stage: 'स्थिति',
    stages: {
      new: 'नई',
      contacted: 'संपर्क किया',
      quoted: 'कोटेशन भेजा',
      followup: 'फॉलो-अप बाकी',
      confirmed: 'पुष्ट',
      lost: 'कन्वर्ट नहीं हुई',
    },
    sources: ['WhatsApp', 'फोन कॉल', 'वेबसाइट', 'रेफरल', 'सोशल मीडिया', 'वॉक-इन'],
    count: 'कुल पूछताछ',
    local:
      'पूछताछ केवल इसी डिवाइस के इस ब्राउज़र में सेव होती है। यह सर्वर पर अपलोड, कर्मचारियों के साथ साझा या बैकअप नहीं होती।',
    required: 'ग्राहक का नाम और फोन नंबर दर्ज करें।',
    remove: 'पूछताछ हटाएँ',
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
    const saved = JSON.parse(localStorage.getItem(storageKey) || '[]')
    return Array.isArray(saved) ? saved : []
  } catch {
    return []
  }
}

export default function EnquiryBoard({ lang }: Props) {
  const t = text[lang]
  const [leads, setLeads] = useState<Lead[]>(readLeads)
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [destination, setDestination] = useState('')
  const [travelDate, setTravelDate] = useState('')
  const [source, setSource] = useState(t.sources[0])
  const [notice, setNotice] = useState('')

  const persist = (next: Lead[]) => {
    setLeads(next)
    try {
      localStorage.setItem(storageKey, JSON.stringify(next))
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
      source,
      stage: 'new',
      createdAt: new Date().toISOString(),
    }
    persist([lead, ...leads])
    setName('')
    setPhone('')
    setDestination('')
    setTravelDate('')
  }

  const updateStage = (id: string, stage: Stage) =>
    persist(leads.map((lead) => (lead.id === id ? { ...lead, stage } : lead)))

  const removeLead = (id: string) =>
    persist(leads.filter((lead) => lead.id !== id))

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
        <div className="enquiry-count">
          <strong>{leads.length}</strong>
          <span>{t.count}</span>
        </div>
      </div>
      <div className="enquiry-form">
        <label>
          {t.name}
          <input value={name} onChange={(e) => setName(e.target.value)} />
        </label>
        <label>
          {t.phone}
          <input
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            inputMode="tel"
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
      {notice && (
        <p className="agent-notice" role="status">
          {notice}
        </p>
      )}
      <div className="enquiry-list">
        {leads.length ? (
          leads.map((lead) => (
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
