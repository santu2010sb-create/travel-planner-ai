import { useMemo, useState } from 'react'
import {
  ArrowRight, ArrowUpRight, CalendarDays, Check, ChevronDown, Compass,
  Globe2, MapPin, Menu, Search, ShieldCheck, Sparkles,
  Wallet, Users, X, Hotel, Mountain, Palmtree, TrainFront
} from 'lucide-react'

type Lang = 'en' | 'bn' | 'hi'
type Trip = { destination: string; origin: string; startDate: string; days: number; travellers: number; budget: number; style: string }

const copy = {
  en: {
    navExplore: 'Explore', navHow: 'How it works', navAgencies: 'For agencies', signIn: 'Sign in',
    eyebrow: 'YOUR NEXT JOURNEY STARTS HERE', titleA: 'See more of the world.', titleB: 'Plan less of it.',
    subtitle: 'Tell us where you want to go. Your AI travel companion turns your ideas and budget into a thoughtful trip plan.',
    start: 'Plan my trip', explore: 'Explore destinations', trusted: 'Made for curious travellers',
    planTitle: 'Build your trip', planSub: 'A few details. A whole lot of inspiration.',
    from: 'Starting from', destination: 'Where do you want to go?', departureDate: 'Departure date', dates: 'Trip duration', travellers: 'Travellers',
    budget: 'Total budget (₹)', style: 'Travel style', generate: 'Create my trip plan', flexible: 'I’m flexible with dates',
    styles: ['Balanced', 'Adventure', 'Relaxed', 'Family', 'Culture & food'],
    popular: 'Places worth dreaming about', popularSub: 'A little inspiration for your next escape.',
    viewAll: 'View all destinations', days: 'days', people: 'travellers',
    why: 'A better way to get there', whySub: 'From first idea to final itinerary, bring the pieces of your trip together.',
    smart: 'Plans around your budget', smartText: 'See estimated costs before you commit. Adjust your trip to match what you want to spend.',
    personal: 'Made for your kind of travel', personalText: 'Family getaway, solo escape or a little adventure — shape the trip around you.',
    clear: 'Your trip, all in one place', clearText: 'Keep your itinerary, budget and saved ideas together as your plans take shape.',
    sample: 'YOUR SAMPLE PLAN', itinerary: 'A taste of your itinerary', illustrative: 'Illustrative plan · Not live availability or prices',
    day1: 'Arrive & settle in', day1text: 'Transfer to your stay, explore the local market and enjoy an easy evening.',
    day2: 'Find the mountain views', day2text: 'Start early for a sunrise viewpoint, then discover the town at your own pace.',
    day3: 'Tea gardens & local flavours', day3text: 'Visit a tea estate, meet local makers and leave room for an unhurried lunch.',
    estimated: 'Estimated trip budget', transport: 'Transport', stay: 'Stay', food: 'Food', activities: 'Activities', buffer: 'Flexibility buffer',
    note: 'Estimates are indicative only. Confirm current fares, hotel rates, opening hours and permits before booking.',
    footer: 'Thoughtful trips begin with a good plan.', footerSub: 'Travel Planner AI · Plan smarter. Travel better.',
    result: 'Your trip idea is ready', resultSub: 'Here is a starter plan based on your inputs. This preview uses illustrative suggestions.',
    close: 'Close preview', edit: 'Edit trip', request: 'Create another plan',
    destinations: ['Darjeeling', 'Goa', 'Jaipur', 'Kerala'],
    destinationDesc: ['Tea gardens & Himalayan views', 'Sunlit beaches & slow days', 'Palaces, colour & heritage', 'Backwaters & green escapes'],
    currency: 'INR'
  },
  bn: {
    navExplore: 'ঘুরে দেখুন', navHow: 'যেভাবে কাজ করে', navAgencies: 'এজেন্সির জন্য', signIn: 'লগ ইন',
    eyebrow: 'আপনার পরবর্তী ভ্রমণ শুরু হোক এখানে', titleA: 'আরও দেখুন পৃথিবী।', titleB: 'পরিকল্পনা হোক সহজ।',
    subtitle: 'কোথায় যেতে চান বলুন। আপনার বাজেট ও পছন্দ অনুযায়ী AI তৈরি করবে সুন্দর ভ্রমণ পরিকল্পনা।',
    start: 'ভ্রমণ পরিকল্পনা করুন', explore: 'গন্তব্য দেখুন', trusted: 'ভ্রমণপ্রেমীদের জন্য',
    planTitle: 'আপনার ভ্রমণ সাজান', planSub: 'কয়েকটি তথ্য দিন, পরিকল্পনা তৈরি হবে।',
    from: 'যাত্রা শুরু', destination: 'কোথায় যেতে চান?', departureDate: 'যাত্রার তারিখ', dates: 'ভ্রমণের দিন', travellers: 'ভ্রমণকারী',
    budget: 'মোট বাজেট (₹)', style: 'ভ্রমণের ধরন', generate: 'ভ্রমণ পরিকল্পনা তৈরি করুন', flexible: 'তারিখ পরিবর্তন হতে পারে',
    styles: ['সামঞ্জস্যপূর্ণ', 'অ্যাডভেঞ্চার', 'আরামদায়ক', 'পরিবার', 'সংস্কৃতি ও খাবার'],
    popular: 'ঘুরতে যাওয়ার স্বপ্নের ঠিকানা', popularSub: 'পরবর্তী ভ্রমণের জন্য কিছু অনুপ্রেরণা।',
    viewAll: 'সব গন্তব্য দেখুন', days: 'দিন', people: 'জন',
    why: 'ভ্রমণ পরিকল্পনা হোক আরও সহজ', whySub: 'প্রথম ভাবনা থেকে সম্পূর্ণ ভ্রমণসূচি—সব এক জায়গায়।',
    smart: 'বাজেট অনুযায়ী পরিকল্পনা', smartText: 'আগেই সম্ভাব্য খরচ দেখুন এবং নিজের বাজেট অনুযায়ী পরিকল্পনা বদলান।',
    personal: 'আপনার পছন্দের ভ্রমণ', personalText: 'পরিবার, একা বা অ্যাডভেঞ্চার—আপনার মতো করে সাজান।',
    clear: 'সব তথ্য এক জায়গায়', clearText: 'ভ্রমণসূচি, বাজেট ও পছন্দের জায়গা একসঙ্গে রাখুন।',
    sample: 'নমুনা ভ্রমণ পরিকল্পনা', itinerary: 'আপনার ভ্রমণসূচির ঝলক', illustrative: 'নমুনা পরিকল্পনা · লাইভ ভাড়া বা বুকিং নয়',
    day1: 'পৌঁছন ও বিশ্রাম', day1text: 'হোটেলে যান, স্থানীয় বাজার ঘুরুন এবং আরাম করে সন্ধ্যা কাটান।',
    day2: 'পাহাড়ের মনোরম দৃশ্য', day2text: 'সূর্যোদয়ের দৃশ্য দেখুন, তারপর নিজের মতো শহর ঘুরে দেখুন।',
    day3: 'চা বাগান ও স্থানীয় খাবার', day3text: 'চা বাগান ঘুরুন, স্থানীয় মানুষের সঙ্গে পরিচিত হন এবং সময় নিয়ে দুপুরের খাবার খান।',
    estimated: 'আনুমানিক ভ্রমণ বাজেট', transport: 'যাতায়াত', stay: 'থাকা', food: 'খাবার', activities: 'ঘোরাঘুরি', buffer: 'অতিরিক্ত',
    note: 'খরচগুলি আনুমানিক। বুকিংয়ের আগে বর্তমান ভাড়া, হোটেলের মূল্য, সময়সূচি ও অনুমতি যাচাই করুন।',
    footer: 'ভালো ভ্রমণ শুরু হয় ভালো পরিকল্পনায়।', footerSub: 'Travel Planner AI · পরিকল্পনা সহজ, ভ্রমণ সুন্দর।',
    result: 'আপনার ভ্রমণের ধারণা তৈরি', resultSub: 'আপনার দেওয়া তথ্যের ভিত্তিতে একটি প্রাথমিক পরিকল্পনা।',
    close: 'বন্ধ করুন', edit: 'পরিবর্তন করুন', request: 'নতুন পরিকল্পনা',
    destinations: ['দার্জিলিং', 'গোয়া', 'জয়পুর', 'কেরালা'],
    destinationDesc: ['চা বাগান ও হিমালয়ের দৃশ্য', 'রোদেলা সমুদ্রসৈকত', 'প্রাসাদ, রং ও ঐতিহ্য', 'ব্যাকওয়াটার ও সবুজ প্রকৃতি'],
    currency: 'INR'
  },
  hi: {
    navExplore: 'घूमें', navHow: 'कैसे काम करता है', navAgencies: 'एजेंसियों के लिए', signIn: 'साइन इन',
    eyebrow: 'आपकी अगली यात्रा यहीं से शुरू', titleA: 'दुनिया को और करीब से देखें।', titleB: 'योजना आसान रखें।',
    subtitle: 'बताइए कहाँ जाना है। आपका AI ट्रैवल साथी बजट और पसंद के अनुसार यात्रा योजना बनाएगा।',
    start: 'यात्रा की योजना बनाएं', explore: 'जगहें देखें', trusted: 'जिज्ञासु यात्रियों के लिए',
    planTitle: 'अपनी यात्रा बनाएं', planSub: 'कुछ जानकारी दें, योजना तैयार होगी।',
    from: 'कहाँ से', destination: 'कहाँ जाना चाहते हैं?', departureDate: 'यात्रा की तारीख', dates: 'यात्रा की अवधि', travellers: 'यात्री',
    budget: 'कुल बजट (₹)', style: 'यात्रा का अंदाज़', generate: 'मेरी यात्रा योजना बनाएं', flexible: 'तारीखें बदल सकती हैं',
    styles: ['संतुलित', 'रोमांच', 'आरामदायक', 'परिवार', 'संस्कृति और भोजन'],
    popular: 'सपनों जैसी जगहें', popularSub: 'आपकी अगली छुट्टी के लिए कुछ प्रेरणा।',
    viewAll: 'सभी जगहें देखें', days: 'दिन', people: 'यात्री',
    why: 'यात्रा की बेहतर शुरुआत', whySub: 'पहले विचार से पूरी यात्रा योजना तक, सब कुछ एक जगह।',
    smart: 'बजट के अनुसार योजना', smartText: 'पहले अनुमानित खर्च देखें और अपने बजट के अनुसार यात्रा बदलें।',
    personal: 'आपकी पसंद की यात्रा', personalText: 'परिवार, अकेले या रोमांच — यात्रा को अपने अनुसार बनाएं।',
    clear: 'आपकी यात्रा, एक जगह', clearText: 'यात्रा कार्यक्रम, बजट और पसंदीदा जगहें साथ रखें।',
    sample: 'नमूना यात्रा योजना', itinerary: 'आपकी यात्रा की एक झलक', illustrative: 'उदाहरण योजना · लाइव उपलब्धता या कीमत नहीं',
    day1: 'पहुंचें और आराम करें', day1text: 'ठहरने की जगह जाएं, स्थानीय बाजार देखें और आराम से शाम बिताएं।',
    day2: 'पहाड़ों के नज़ारे', day2text: 'सूर्योदय का नज़ारा देखें और फिर शहर को अपनी गति से घूमें।',
    day3: 'चाय बागान और स्थानीय स्वाद', day3text: 'चाय बागान जाएं, स्थानीय लोगों से मिलें और आराम से भोजन करें।',
    estimated: 'अनुमानित यात्रा बजट', transport: 'यातायात', stay: 'ठहरना', food: 'भोजन', activities: 'गतिविधियां', buffer: 'अतिरिक्त',
    note: 'ये केवल अनुमान हैं। बुकिंग से पहले वर्तमान किराया, होटल दर, समय और परमिट की पुष्टि करें।',
    footer: 'अच्छी यात्रा की शुरुआत अच्छी योजना से।', footerSub: 'Travel Planner AI · बेहतर योजना, बेहतर सफर।',
    result: 'आपकी यात्रा का विचार तैयार', resultSub: 'आपकी जानकारी पर आधारित एक शुरुआती योजना।',
    close: 'बंद करें', edit: 'बदलें', request: 'नई योजना',
    destinations: ['दार्जिलिंग', 'गोवा', 'जयपुर', 'केरल'],
    destinationDesc: ['चाय बागान और हिमालयी नज़ारे', 'धूप वाले समुद्र तट', 'महल, रंग और विरासत', 'बैकवॉटर और हरियाली'],
    currency: 'INR'
  }
}

const places = [
  { name: 'Darjeeling', country: 'West Bengal, India', image: 'photo-1544735716-392fe2489ffa', icon: Mountain, tag: 'Mountain escape' },
  { name: 'Goa', country: 'India', image: 'photo-1512343879784-a960bf40e7f2', icon: Palmtree, tag: 'Beach days' },
  { name: 'Jaipur', country: 'Rajasthan, India', image: 'photo-1599661046827-dacff0c0f09a', icon: Compass, tag: 'Culture & heritage' },
  { name: 'Kerala', country: 'India', image: 'photo-1602216056096-3b40cc0c9944', icon: Palmtree, tag: 'Nature & backwaters' },
]


const destinationGuides: Record<string, { history: string; culture: string; food: string; attractions: string; experience: string }> = {
  Darjeeling: {
    history: 'A hill town shaped by Himalayan trade, tea cultivation and the Darjeeling Himalayan Railway, a UNESCO World Heritage mountain railway.',
    culture: 'A vibrant mix of Nepali, Lepcha, Bhutia and Bengali influences, with monasteries, local festivals and tea-estate heritage.',
    food: 'Try momos, thukpa, traditional Nepali dishes and locally grown Darjeeling tea.',
    attractions: 'Tiger Hill, Batasia Loop, Ghoom Monastery, Himalayan Mountaineering Institute and tea estates.',
    experience: 'Ride the heritage toy train, visit a tea estate and enjoy clear-day views of Kanchenjunga.'
  },
  Goa: {
    history: 'Goa has a long maritime history and a strong Portuguese colonial legacy, visible in its churches, forts and old quarters.',
    culture: 'Konkani traditions, Indo-Portuguese architecture, music, village festivals and a lively coastal way of life.',
    food: 'Explore Goan fish curry, xacuti, bebinca and local vegetarian Konkani cuisine.',
    attractions: 'Old Goa churches, Fort Aguada, Panaji’s Fontainhas quarter and the beaches of North and South Goa.',
    experience: 'Explore a heritage quarter, visit a spice plantation or enjoy a responsible guided coastal experience.'
  },
  Jaipur: {
    history: 'Founded in 1727 by Maharaja Sawai Jai Singh II, Jaipur is known for its planned historic city and royal heritage.',
    culture: 'Rajasthani crafts, block printing, blue pottery, folk music, traditional markets and palace architecture.',
    food: 'Taste dal baati churma, ghewar, pyaaz kachori and other Rajasthani specialties.',
    attractions: 'Amber Fort, Hawa Mahal, City Palace, Jantar Mantar and the historic bazaars.',
    experience: 'Visit a craft workshop, explore the old city on foot and learn about traditional block printing.'
  },
  Kerala: {
    history: 'Kerala’s history is connected with Indian Ocean spice trade, ancient ports and diverse religious and cultural communities.',
    culture: 'Known for Kathakali, Theyyam, temple festivals, Ayurveda traditions, coir crafts and Malayalam literature.',
    food: 'Try appam with stew, puttu and kadala curry, Kerala sadya and regional seafood dishes.',
    attractions: 'Alleppey backwaters, Fort Kochi, Munnar tea country, Periyar and heritage temples.',
    experience: 'Take a locally operated backwater cruise, visit a tea garden or attend a cultural performance.'
  }
}

function App() {
  const [lang, setLang] = useState<Lang>('en')
  const [trip, setTrip] = useState<Trip>({ origin: 'Kolkata', destination: 'Darjeeling', startDate: '', days: 5, travellers: 2, budget: 30000, style: 'Balanced' })
  const [showPlan, setShowPlan] = useState(false)
  const [mobileMenu, setMobileMenu] = useState(false)
  const t = copy[lang]
  const currency = useMemo(() => new Intl.NumberFormat(lang === 'en' ? 'en-IN' : lang === 'bn' ? 'bn-IN' : 'hi-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }), [lang])
  const update = (key: keyof Trip, value: string | number) => setTrip(current => ({ ...current, [key]: value }))

  const budgetRows = [
    { label: t.transport, amount: Math.round(trip.budget * .30), icon: TrainFront },
    { label: t.stay, amount: Math.round(trip.budget * .34), icon: Hotel },
    { label: t.food, amount: Math.round(trip.budget * .15), icon: Wallet },
    { label: t.activities, amount: Math.round(trip.budget * .14), icon: Compass },
    { label: t.buffer, amount: Math.round(trip.budget * .07), icon: ShieldCheck },
  ]

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="#" aria-label="Travel Planner AI home">
          <span className="brand-mark"><Compass size={21} strokeWidth={2.2}/></span>
          <span>travel<span className="brand-light">planner</span><sup> AI</sup></span>
        </a>
        <nav className={mobileMenu ? 'nav-links open' : 'nav-links'}>
          <a href="#explore" onClick={() => setMobileMenu(false)}>{t.navExplore}</a>
          <a href="#how" onClick={() => setMobileMenu(false)}>{t.navHow}</a>
          <a href="#agencies" onClick={() => setMobileMenu(false)}>{t.navAgencies}</a>
        </nav>
        <div className="top-actions">
          <label className="language-select" aria-label="Choose language">
            <Globe2 size={16}/>
            <select value={lang} onChange={e => setLang(e.target.value as Lang)}>
              <option value="en">EN</option><option value="bn">বাংলা</option><option value="hi">हिन्दी</option>
            </select>
            <ChevronDown size={13}/>
          </label>
          <button className="sign-in">{t.signIn}</button>
          <button className="menu-toggle" onClick={() => setMobileMenu(v => !v)} aria-label="Toggle menu">{mobileMenu ? <X/> : <Menu/>}</button>
        </div>
      </header>

      <main>
        <section className="hero">
          <div className="hero-photo" />
          <div className="hero-shade" />
          <div className="hero-content">
            <div className="eyebrow"><span className="eyebrow-line"/> {t.eyebrow}</div>
            <h1>{t.titleA}<br/><em>{t.titleB}</em></h1>
            <p>{t.subtitle}</p>
            <div className="hero-buttons">
              <a href="#planner" className="button button-primary">{t.start}<ArrowRight size={17}/></a>
              <a href="#explore" className="button button-glass">{t.explore}</a>
            </div>
            <div className="hero-foot"><span className="avatar-stack"><i>✦</i><i>✈</i><i>⌖</i></span><span>{t.trusted}</span></div>
          </div>
          <div className="hero-note"><span className="note-dot"/> Thoughtfully planned, beautifully travelled</div>
        </section>

        <section className="planner-section section-wrap" id="planner">
          <div className="section-heading">
            <div><div className="kicker"><Sparkles size={14}/> AI TRIP BUILDER</div><h2>{t.planTitle}</h2><p>{t.planSub}</p></div>
            <div className="step-indicator"><span>01</span><i/> <span>02</span><i/> <span>03</span></div>
          </div>
          <div className="planner-card">
            <div className="form-grid">
              <label className="field"><span><MapPin size={15}/>{t.from}</span><input value={trip.origin} onChange={e => update('origin', e.target.value)} placeholder="e.g. Kolkata"/></label>
              <label className="field"><span><Search size={15}/>{t.destination}</span><input value={trip.destination} onChange={e => update('destination', e.target.value)} placeholder="e.g. Darjeeling"/></label>
              <label className="field"><span><CalendarDays size={15}/>{t.departureDate}</span><input type="date" value={trip.startDate} min={new Date().toLocaleDateString('en-CA')} onChange={e => update('startDate', e.target.value)}/></label>
              <label className="field"><span><CalendarDays size={15}/>{t.dates}</span><select value={trip.days} onChange={e => update('days', Number(e.target.value))}>{[2,3,4,5,6,7,8,10,12,14].map(n => <option key={n} value={n}>{n} {t.days}</option>)}</select></label>
              <label className="field"><span><Users size={15}/>{t.travellers}</span><select value={trip.travellers} onChange={e => update('travellers', Number(e.target.value))}>{[1,2,3,4,5,6,7,8,9,10].map(n => <option key={n} value={n}>{n} {t.people}</option>)}</select></label>
              <label className="field"><span><Wallet size={15}/>{t.budget}</span><input type="number" min="1000" step="1000" value={trip.budget} onChange={e => update('budget', Math.max(0, Number(e.target.value)))}/></label>
              <label className="field"><span><Compass size={15}/>{t.style}</span><select value={trip.style} onChange={e => update('style', e.target.value)}>{['Balanced','Adventure','Relaxed','Family','Culture & food'].map((s,i) => <option key={s} value={s}>{t.styles[i]}</option>)}</select></label>
            </div>
            <div className="planner-bottom">
              <span className="secure-note"><ShieldCheck size={15}/> Your trip details stay yours</span>
              <button className="button button-primary" onClick={() => setShowPlan(true)}>{t.generate}<Sparkles size={16}/></button>
            </div>
          </div>
        </section>

        <section className="destinations-section section-wrap" id="explore">
          <div className="section-heading compact">
            <div><div className="kicker">FIND YOUR SOMEWHERE</div><h2>{t.popular}</h2><p>{t.popularSub}</p></div>
            <a className="text-link" href="#planner">{t.viewAll}<ArrowUpRight size={16}/></a>
          </div>
          <div className="destination-grid">
            {places.map((place, i) => {
              const Icon = place.icon
              return <button className="destination-card" key={place.name} onClick={() => { update('destination', place.name); document.getElementById('planner')?.scrollIntoView({ behavior: 'smooth' }) }}>
                <img src={`https://images.unsplash.com/${place.image}?auto=format&fit=crop&w=900&q=85`} alt={`${place.name} travel destination`} />
                <span className="destination-overlay"/>
                <span className="destination-tag"><Icon size={13}/>{place.tag}</span>
                <span className="destination-info"><span><strong>{t.destinations[i]}</strong><small>{place.country}</small></span><span className="round-arrow"><ArrowUpRight size={18}/></span></span>
              </button>
            })}
          </div>
        </section>


        <section className="guide-section section-wrap" id="destination-guide">
          <div className="section-heading compact">
            <div><div className="kicker"><Compass size={14}/> DESTINATION DISCOVERY</div><h2>{lang === 'bn' ? 'গন্তব্যকে জানুন, তারপর ভ্রমণ করুন' : lang === 'hi' ? 'जगह को जानें, फिर यात्रा करें' : 'Discover the place before you go'}</h2><p>{lang === 'bn' ? 'ইতিহাস, সংস্কৃতি, স্থানীয় খাবার ও উল্লেখযোগ্য আকর্ষণ একসঙ্গে।' : lang === 'hi' ? 'इतिहास, संस्कृति, स्थानीय भोजन और प्रमुख आकर्षण एक साथ।' : 'History, culture, local food and memorable attractions in one place.'}</p></div>
          </div>
          {destinationGuides[trip.destination.trim()] ? <div className="guide-card">
            <div className="guide-heading"><span className="guide-pin"><MapPin size={18}/></span><div><h3>{trip.destination}</h3><small>{lang === 'bn' ? 'নির্বাচিত গন্তব্যের পরিচিতি' : lang === 'hi' ? 'चुने गए गंतव्य का परिचय' : 'Destination overview'}</small></div></div>
            <div className="guide-grid">
              {([
                [lang === 'bn' ? 'ইতিহাস' : lang === 'hi' ? 'इतिहास' : 'History', destinationGuides[trip.destination.trim()].history],
                [lang === 'bn' ? 'সংস্কৃতি' : lang === 'hi' ? 'संस्कृति' : 'Culture', destinationGuides[trip.destination.trim()].culture],
                [lang === 'bn' ? 'স্থানীয় খাবার' : lang === 'hi' ? 'स्थानीय भोजन' : 'Local food', destinationGuides[trip.destination.trim()].food],
                [lang === 'bn' ? 'উল্লেখযোগ্য আকর্ষণ' : lang === 'hi' ? 'मुख्य आकर्षण' : 'Top attractions', destinationGuides[trip.destination.trim()].attractions],
                [lang === 'bn' ? 'বিশেষ অভিজ্ঞতা' : lang === 'hi' ? 'खास अनुभव' : 'Unique experiences', destinationGuides[trip.destination.trim()].experience]
              ] as [string, string][]).map(([heading, detail]) => <article className="guide-item" key={heading}><h4>{heading}</h4><p>{detail}</p></article>)}
            </div>
            <p className="guide-source">{lang === 'bn' ? 'তথ্য: প্রাথমিক গন্তব্য-পরিচিতি। ভ্রমণের আগে স্থানীয় সরকারি পর্যটন দপ্তর থেকে সময়সূচি, প্রবেশমূল্য ও বিধিনিষেধ যাচাই করুন।' : lang === 'hi' ? 'जानकारी: प्रारंभिक गंतव्य परिचय। यात्रा से पहले स्थानीय आधिकारिक पर्यटन स्रोत से समय, शुल्क और नियम जाँचें।' : 'Source note: introductory destination guide. Verify timings, entry fees and restrictions with official local tourism sources before travel.'}</p>
          </div> : <div className="guide-empty"><Compass size={22}/><p>{lang === 'bn' ? 'আপনার দেওয়া গন্তব্যের জন্য নির্ভরযোগ্য তথ্যসূত্র যাচাই করে ইতিহাস, সংস্কৃতি, খাবার ও আকর্ষণের বিবরণ যোগ করা হবে। এই মুহূর্তে যাচাইকৃত গাইড উপলব্ধ নেই—তাই অনুমান করে তথ্য দেখানো হচ্ছে না।' : lang === 'hi' ? 'आपके गंतव्य के लिए विश्वसनीय स्रोत जाँचकर इतिहास, संस्कृति, भोजन और आकर्षण जोड़े जाएंगे। अभी सत्यापित गाइड उपलब्ध नहीं है, इसलिए अनुमानित जानकारी नहीं दिखाई जा रही।' : 'A destination guide will be added after checking reliable sources for your destination. No verified guide is available yet, so we will not invent details.'}</p></div>}
        </section>

        <section className="why-section" id="how">
          <div className="section-wrap">
            <div className="section-heading centered"><div className="kicker">LESS GUESSWORK, MORE GETAWAY</div><h2>{t.why}</h2><p>{t.whySub}</p></div>
            <div className="benefit-grid">
              <article className="benefit"><span className="benefit-icon"><Wallet/></span><h3>{t.smart}</h3><p>{t.smartText}</p></article>
              <article className="benefit"><span className="benefit-icon"><Sparkles/></span><h3>{t.personal}</h3><p>{t.personalText}</p></article>
              <article className="benefit"><span className="benefit-icon"><Compass/></span><h3>{t.clear}</h3><p>{t.clearText}</p></article>
            </div>
          </div>
        </section>

        <section className="sample-section section-wrap">
          <div className="sample-image"><img src="https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1100&q=85" alt="Himalayan mountain landscape"/><span className="image-caption"><MapPin size={14}/> The Himalayas, India</span></div>
          <div className="sample-content">
            <div className="kicker"><Sparkles size={14}/>{t.sample}</div><h2>{t.itinerary}</h2><p className="sample-disclaimer">{t.illustrative}</p>
            <div className="timeline">
              <div className="timeline-item"><span>01</span><div><h3>{t.day1}</h3><p>{t.day1text}</p></div></div>
              <div className="timeline-item"><span>02</span><div><h3>{t.day2}</h3><p>{t.day2text}</p></div></div>
              <div className="timeline-item"><span>03</span><div><h3>{t.day3}</h3><p>{t.day3text}</p></div></div>
            </div>
          </div>
        </section>

        <section className="budget-section section-wrap">
          <div className="budget-card">
            <div className="budget-copy"><div className="kicker"><Wallet size={14}/> PLAN WITH CLARITY</div><h2>{t.estimated}</h2><p>Build a trip that feels right for you, with a clear view of where your budget could go.</p><strong className="budget-total">{currency.format(trip.budget)}</strong><small>Sample allocation · editable in the trip builder</small></div>
            <div className="budget-breakdown">
              {budgetRows.map(row => <div className="budget-row" key={row.label}><div className="budget-label"><span><row.icon size={16}/>{row.label}</span><b>{currency.format(row.amount)}</b></div><div className="bar-track"><i style={{ width: `${trip.budget ? row.amount / trip.budget * 100 : 0}%` }}/></div></div>)}
            </div>
          </div>
          <p className="fine-print"><ShieldCheck size={14}/>{t.note}</p>
        </section>

        <section className="agency-cta" id="agencies">
          <div className="agency-inner"><div><div className="kicker">BUILT FOR TRAVEL PROFESSIONALS</div><h2>Bring your travel business<br/><em>into the journey.</em></h2><p>Manage packages, vehicles and customer enquiries from one simple agency workspace.</p></div><a href="mailto:agencies@travelplannerai.example" className="button button-light">Agency partnership <ArrowUpRight size={17}/></a></div>
        </section>
      </main>

      <footer className="footer"><a className="brand footer-brand" href="#"><span className="brand-mark"><Compass size={19}/></span><span>travel<span className="brand-light">planner</span><sup> AI</sup></span></a><span>{t.footer}</span><small>{t.footerSub}</small></footer>

      {showPlan && <div className="modal-backdrop" role="presentation" onClick={() => setShowPlan(false)}>
        <section className="plan-modal proposal-modal" role="dialog" aria-modal="true" aria-labelledby="modal-title" onClick={e => e.stopPropagation()}>
          <button className="modal-close" onClick={() => setShowPlan(false)} aria-label="Close"><X/></button>
          <div className="modal-kicker"><Sparkles size={15}/> {lang === 'bn' ? 'সম্পূর্ণ ট্যুর প্রস্তাব' : lang === 'hi' ? 'पूरा यात्रा प्रस्ताव' : 'DETAILED TOUR PROPOSAL'}</div>
          <h2 id="modal-title">{trip.origin || '—'} → {trip.destination || '—'}</h2>
          <p>{trip.travellers} {t.people} · {trip.days} {t.days} · {currency.format(trip.budget)} {lang === 'bn' ? 'সর্বোচ্চ বাজেট' : lang === 'hi' ? 'अधिकतम बजट' : 'budget ceiling'}{trip.startDate ? ' · ' + (lang==='bn'?'যাত্রা: ':'Departure: ') + new Date(trip.startDate+'T00:00:00').toLocaleDateString(lang==='bn'?'bn-IN':lang==='hi'?'hi-IN':'en-IN') : ''}</p>
          {trip.destination.trim().toLowerCase() === 'darjeeling' && trip.origin.trim().toLowerCase() === 'kolkata' && trip.days === 5 ? (() => {
            const n = trip.travellers;
            const costs = [
              {label: lang === 'bn' ? 'কলকাতা–NJP যাওয়া-আসা ট্রেন (3AC আনুমানিক)' : 'Kolkata–NJP return train (3AC estimate)', amount: 2200*n},
              {label: lang === 'bn' ? 'দার্জিলিংয়ে ৩ রাত বাজেট ডাবল রুম' : '3 nights budget double room in Darjeeling', amount: 3600*Math.ceil(n/2)},
              {label: lang === 'bn' ? 'NJP–দার্জিলিং শেয়ার জিপ যাওয়া-আসা' : 'NJP–Darjeeling shared jeep return', amount: 700*n},
              {label: lang === 'bn' ? 'স্থানীয় দর্শন (শেয়ার গাড়ি)' : 'Local sightseeing (shared vehicle)', amount: 1250*n},
              {label: lang === 'bn' ? 'খাবার ও চা (৫ দিন)' : 'Food and tea (5 days)', amount: 2250*n},
              {label: lang === 'bn' ? 'টয় ট্রেন জয়রাইড' : 'Toy train joy ride', amount: 1000*n},
              {label: lang === 'bn' ? 'প্রবেশমূল্য ও ছোটখাটো খরচ' : 'Entry fees and small expenses', amount: 500*n},
              {label: lang === 'bn' ? 'জরুরি সংরক্ষিত অর্থ' : 'Emergency reserve', amount: 1500*n}
            ];
            const total = costs.reduce((sum,row)=>sum+row.amount,0);
            const money = (v:number) => currency.format(v);
            const days = [
              [lang==='bn'?'কলকাতা থেকে NJP রওনা':'Kolkata to NJP overnight train',lang==='bn'?'রাতের ট্রেনে যাত্রা। ট্রেনের নির্দিষ্ট সময় ও আসন IRCTC-তে যাত্রার তারিখ দিয়ে যাচাই করুন।':'Board an overnight train to NJP. Confirm train timing and berth availability on IRCTC for the chosen date.'],
              [lang==='bn'?'NJP থেকে দার্জিলিং ও চৌরাস্তা':'NJP to Darjeeling and Chowrasta',lang==='bn'?'NJP থেকে প্রায় ৭০–৮১ কিমি, গাড়িতে আনুমানিক ৩ ঘণ্টা। হোটেলে চেক-ইন, বিশ্রাম, সন্ধ্যায় Mall Road ও Chowrasta।':'About 70–81 km from NJP; allow roughly 3 hours by road. Check in, rest, then take an easy evening walk around Mall Road and Chowrasta.'],
              [lang==='bn'?'টাইগার হিল ও ঘুম–বাতাসিয়া দর্শন':'Tiger Hill, Ghoom and Batasia Loop',lang==='bn'?'ভোরে আবহাওয়া অনুকূলে থাকলে সূর্যোদয়। এরপর Batasia Loop ও Ghoom Monastery; দুপুরে বিশ্রাম, বিকেলে Himalayan Mountaineering Institute / Zoo (খোলার দিন আগে যাচাই করুন)।':'Early Tiger Hill sunrise if weather permits, then Batasia Loop and Ghoom Monastery. Rest after lunch; visit the Himalayan Mountaineering Institute / Zoo only after checking its opening day.'],
              [lang==='bn'?'চা বাগান, পিস প্যাগোডা ও টয় ট্রেন':'Tea estate, Peace Pagoda and toy train',lang==='bn'?'সকালে Happy Valley Tea Estate (ভিজিটর প্রবেশ নিশ্চিত করে), পরে Japanese Temple ও Peace Pagoda। বিকেলে নির্ধারিত আসন পেলে heritage toy-train joy ride।':'Visit Happy Valley Tea Estate (confirm visitor access), then the Japanese Temple and Peace Pagoda. Take a heritage toy-train joy ride if a suitable departure is available.'],
              [lang==='bn'?'দার্জিলিং থেকে NJP হয়ে কলকাতা ফেরা':'Return to Kolkata via NJP',lang==='bn'?'সকালে চেক-আউট করে NJP-র উদ্দেশে রওনা। ট্রেন ছাড়ার যথেষ্ট আগে স্টেশনে পৌঁছন; রাতের ট্রেনে কলকাতা ফেরা।':'Check out and travel back to NJP in the morning. Reach the station well before your train; return to Kolkata by train.']
            ];
            return <div>
              <div className="proposal-notice"><ShieldCheck size={17}/><span>{lang==='bn'?'দার্জিলিংয়ের জন্য ৫ দিনের নমুনা পরিকল্পনা। খরচগুলি ২০২৬ সালের প্রকাশিত গাইড/অনলাইন তালিকা থেকে তৈরি আনুমানিক হিসাব; আপনার নির্দিষ্ট তারিখে বুকিং মূল্য বা availability নয়।':'A 5-day Darjeeling sample plan. Costs are indicative estimates based on published 2026 guides/listings, not date-specific booking quotes or availability.'}</span></div>
              <div className="proposal-section"><h3>1. {lang==='bn'?'ভ্রমণের সারাংশ':'Trip summary'}</h3><div className="proposal-facts"><span><b>Route</b>{trip.origin} → NJP → Darjeeling</span><span><b>Duration</b>5 days / 4 nights (1 train night each way, 3 hotel nights)</span><span><b>Travellers</b>{n}</span><span><b>Departure date</b>{trip.startDate || 'Not selected'}</span><span><b>Budget ceiling</b>{money(trip.budget)}</span></div></div>
              <div className="proposal-section"><h3>2. {lang==='bn'?'বাজেটের বিস্তারিত':'Detailed budget estimate'}</h3><div className="proposal-costs">{costs.map(row=><div key={row.label}><span>{row.label}</span><b>{money(row.amount)}</b></div>)}</div><div className="proposal-total"><span>{lang==='bn'?'আনুমানিক মোট':'Estimated total'}</span><b>{money(total)}</b></div><p className="proposal-muted">{total<=trip.budget?(lang==='bn'?'আনুমানিক বাজেটের মধ্যে অবশিষ্ট: ':'Estimated headroom: ')+money(trip.budget-total):(lang==='bn'?'বাজেটের সম্ভাব্য ঘাটতি: ':'Estimated shortfall: ')+money(total-trip.budget)}. {lang==='bn'?'ব্যক্তিগত গাড়ি, peak-season tariff, অতিরিক্ত লাগেজ/খাবার এবং booking charges এতে ধরা নেই।':'Private cabs, peak-season tariffs, extra luggage/meals and booking charges are not included.'}</p></div>
              <div className="proposal-section"><h3>3. {lang==='bn'?'দিনভিত্তিক বিস্তারিত ভ্রমণসূচি':'Detailed day-wise itinerary'}</h3><div className="proposal-days">{days.map((d,i)=><div className="proposal-day" key={i}><b>Day {i+1}</b><div><strong>{d[0]}</strong><p>{d[1]}</p></div></div>)}</div></div>
              <div className="proposal-section"><h3>4. {lang==='bn'?'দর্শনীয় স্থান ও বিশেষ অভিজ্ঞতা':'Attractions and special experiences'}</h3><p className="proposal-muted">Tiger Hill (weather-dependent Kanchenjunga sunrise), Batasia Loop, Ghoom Monastery, Himalayan Mountaineering Institute, Padmaja Naidu Himalayan Zoological Park, Happy Valley Tea Estate, Japanese Temple, Peace Pagoda and Darjeeling Himalayan Railway joy ride.</p></div>
              <div className="proposal-section"><h3>5. {lang==='bn'?'ইতিহাস, সংস্কৃতি ও স্থানীয় খাবার':'History, culture and local food'}</h3><div className="proposal-guide"><p><b>History:</b> Himalayan trade, tea cultivation and the UNESCO-listed Darjeeling Himalayan Railway shaped the town.</p><p><b>Culture:</b> Nepali, Lepcha, Bhutia and Bengali influences; monasteries, tea-estate heritage and local festivals.</p><p><b>Food:</b> Momos, thukpa, Nepali thali, sel roti, aloo dum and Darjeeling tea. Local cafés and simple thali meals help control costs.</p></div></div>
              <div className="proposal-section"><h3>6. {lang==='bn'?'হোটেল, গাড়ি ও যোগাযোগের তথ্য':'Stay, transport and contact options'}</h3><p className="proposal-muted">Budget double room planning range: approximately ₹2,000–₹4,000 per night; confirm room type, taxes, breakfast, heater charges and cancellation terms directly.</p><div className="proposal-contact"><b>Darjeeling Homestay Mangkhim</b><span>Lower Toong Soong Road, near Priyanka Hotel, Chauk Bazaar</span><a href="tel:+919733192399">+91 97331 92399</a></div><div className="proposal-contact"><b>SVR INN</b><span>7B Laden La Road, near SBI Beechwood, Chauk Bazaar</span><a href="tel:+918334033452">+91 83340 33452</a></div><p className="proposal-muted">Shared jeep: indicative ₹250–₹400 per person each way. Private NJP–Darjeeling taxi: roughly ₹2,700–₹3,300 one way in an online route estimate; confirm vehicle, luggage, route and final fare.</p><div className="proposal-contact"><b>Darjeeling Car Rental Service (Khangri Karpoo)</b><span>Victoria Road, Chauk Bazaar</span><a href="tel:+919306220309">+91 93062 20309</a></div><div className="proposal-contact"><b>Gourik Cab Services</b><span>NJP Railway Station Road, Siliguri</span><a href="tel:+919800083783">+91 98000 83783</a></div><p className="proposal-muted">Contacts are directory-listed, not personally vetted; call to verify identity, availability, current rates and payment terms before sending an advance.</p></div>
              <div className="proposal-section"><h3>7. {lang==='bn'?'বাজেট মূল্যায়ন ও যাচাইয়ের তালিকা':'Budget assessment and booking checklist'}</h3><p className="proposal-muted">This sample estimate is {total<=trip.budget?'within':'above'} your budget ceiling. Before booking: choose travel dates; check train fare/availability on IRCTC; get written hotel quote; confirm shared/private transfer; check toy-train schedule and attraction opening days; keep emergency reserve separate. Checked against published online information on 5 Dec 2026; prices may change.</p></div>
              <div className="proposal-sources"><b>Reference notes</b><p>2026 budget cost guide: Himalaya Hives. Route and transfer ranges: Rome2Rio / published route listings. Train options and live booking: IRCTC. Hotel and operator contacts: local business directory listings.</p></div>
            </div>
          })() : <div>
            {(() => {
              const key = Object.keys(destinationGuides).find(name => name.toLowerCase() === trip.destination.trim().toLowerCase());
              const guide = key ? destinationGuides[key] : null;
              const city = key || trip.destination.trim();
              const plans: Record<string, string[]> = {
                Goa: ['Arrive, check in and explore Panaji / Fontainhas','North Goa: Fort Aguada, Candolim and nearby beaches','Old Goa heritage churches, local food and relaxed afternoon','South Goa beaches and a slower coastal day','Check out and return journey'],
                Jaipur: ['Arrive, check in and explore the old city bazaars','Amber Fort and nearby heritage sites','City Palace, Jantar Mantar and Hawa Mahal area','Craft markets, local food and optional museum visit','Check out and return journey'],
                Kerala: ['Arrive in Kochi, check in and explore Fort Kochi','Fort Kochi heritage walk and local cultural sights','Transfer towards Munnar / chosen hill region; scenic stops','Nature, tea country or backwater activity based on selected base','Return transfer and departure']
              };
              const dayNames = plans[city] || [];
              const daysList = Array.from({length:trip.days},(_,i)=>dayNames[i] || (i===0?'Arrival, check-in and local orientation':i===trip.days-1?'Check-out and return journey':'Flexible local sightseeing, meals and rest'));
              const money = (v:number) => currency.format(v);
              const perPersonRanges: Record<string,[number,number]> = { Goa:[5000,6500], Kerala:[8000,18000] };
              const range = perPersonRanges[city];
              const low = range ? range[0]*trip.travellers : null;
              const high = range ? range[1]*trip.travellers : null;
              return <div>
                <div className="proposal-notice"><ShieldCheck size={17}/><span>{guide ? 'A destination-specific starter proposal is provided. Published cost benchmarks are indicative; this is not a final total without travel dates, transport tickets and supplier quotations.' : 'A verified guide is not available for this destination yet. Attractions, fares and contacts are not invented.'}</span></div>
                <div className="proposal-section"><h3>1. Trip summary</h3><div className="proposal-facts"><span><b>Route</b>{trip.origin} → {city}</span><span><b>Duration</b>{trip.days} days / {Math.max(0,trip.days-1)} nights (subject to transport schedule)</span><span><b>Travellers</b>{trip.travellers}</span><span><b>Departure date</b>{trip.startDate || 'Not selected'}</span><span><b>Budget ceiling</b>{money(trip.budget)}</span></div></div>
                <div className="proposal-section"><h3>2. Budget estimate and cost structure</h3>
                  {range ? <><p className="proposal-muted">Published broad budget benchmark for {city}: {money(range[0])}–{money(range[1])} per person. For {trip.travellers} travellers: {money(low!)}–{money(high!)}. Origin-to-destination tickets may be extra.</p><div className="proposal-total"><span>Budget ceiling</span><b>{money(trip.budget)}</b></div><p className="proposal-muted">{trip.budget < low! ? 'Your budget is below the lower published benchmark; reduce nights, choose shared transport, or increase the budget.' : trip.budget >= high! ? 'Your budget may cover the broad destination benchmark, but intercity travel and date-specific quotes still need checking.' : 'Your budget is within the broad benchmark range; choose low-cost stays and shared transport to control spend.'}</p></> : <p className="proposal-muted">Destination cost estimate requires travel dates and current hotel / transport quotations. No invented amounts are shown.</p>}
                  <div className="proposal-costs">{['Intercity train / flight / bus tickets','Accommodation','Local transport and transfers','Meals and drinking water','Attractions and activities','Emergency reserve'].map(label=><div key={label}><span>{label}</span><b>Date / quote dependent</b></div>)}</div>
                </div>
                <div className="proposal-section"><h3>3. Day-wise itinerary</h3><div className="proposal-days">{daysList.map((name,i)=><div className="proposal-day" key={i}><b>Day {i+1}</b><div><strong>{name}</strong><p>{guide ? (i===0?'Allow time for arrival, check-in, meals and rest. Confirm transfer time for the chosen arrival point.':i===trip.days-1?'Keep a buffer for check-out and the onward journey; verify departure schedules before fixing sightseeing.':guide.attractions+' Plan one area at a time, with meal and rest breaks; verify current opening hours and local transfers.') : 'Exact sights, distances, travel time and opening hours need destination-specific research.'}</p></div></div>)}</div></div>
                <div className="proposal-section"><h3>4. Attractions and unique experiences</h3>{guide ? <div className="proposal-guide"><p>{guide.attractions}</p><p>{guide.experience}</p></div> : <p className="proposal-muted">Not yet verified for this destination.</p>}</div>
                <div className="proposal-section"><h3>5. History, culture and local food</h3>{guide ? <div className="proposal-guide"><p><b>History:</b> {guide.history}</p><p><b>Culture:</b> {guide.culture}</p><p><b>Food:</b> {guide.food}</p></div> : <p className="proposal-muted">A researched destination guide is required before these details can be supplied.</p>}</div>
                <div className="proposal-section"><h3>6. Hotels, local transport and contacts</h3><p className="proposal-muted">Choose a central, well-connected stay area close to your itinerary. Hotel names, phone numbers and car operators will only be listed after checking current business records and availability. Request written quotes covering taxes, inclusions, cancellation terms, vehicle type and driver allowance.</p></div>
                <div className="proposal-section"><h3>7. Budget assessment and booking checklist</h3><p className="proposal-muted">Confirm travel dates and arrival station / airport; compare fares; request at least two stay quotations; confirm local transfer costs and sightseeing inclusions; verify attraction opening days and entry fees; keep an emergency reserve. Your budget is a ceiling, not a spending target.</p></div>
                <div className="proposal-sources"><b>Research references</b><p>{city==='Goa'?'TravelBudgetly 2026–27 Goa cost guide (indicative budget ranges).':city==='Kerala'?'Bajaj Markets Kerala trip cost guide (indicative market benchmarks).':city==='Jaipur'?'Rajasthan Tourism official Jaipur guide (attraction information and selected published timings / fees).':'Destination guide is not yet sourced.'} Verify live fares and rates before booking.</p></div>
              </div>
            })()}
          </div>
          <div className="modal-actions"><button className="button button-outline" onClick={() => setShowPlan(false)}>{t.edit}</button><button className="button button-primary" onClick={() => setShowPlan(false)}>{t.close}<Check size={16}/></button></div>
        </section>
      </div>}
    </div>
  )
}

export default App
