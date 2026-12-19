import { useEffect, useMemo, useState } from 'react'
import {
  calculateTripCost,
  formatINRRange,
  rateMetadata,
  getSupportedOrigins,
  type CostEstimate,
} from './lib/costEngine'
import { costCopy } from './costI18n'
import TravelChat from './TravelChat'
import AgentWorkspace from './components/AgentWorkspace'
import EnquiryBoard from './components/EnquiryBoard'
import { getAgenciesServingDestination } from './lib/agencyRegistry'
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Check,
  ChevronDown,
  Compass,
  Globe2,
  MapPin,
  Menu,
  Search,
  ShieldCheck,
  Sparkles,
  Wallet,
  Users,
  X,
  Hotel,
  Mountain,
  Palmtree,
  TrainFront,
} from 'lucide-react'

type Lang = 'en' | 'bn' | 'hi'
type Trip = {
  destination: string
  origin: string
  travelMode: 'car-from-origin' | 'public-to-hub'
  startDate: string
  days: number
  travellers: number
  adults: number
  children: number
  youngChildren: number
  seniors: number
  vehicle: 'sedan' | 'innova' | 'tempoTraveller'
  hotelCategory: 'budget' | 'standard' | 'premium'
  season:
    'offSeason' | 'normal' | 'summer' | 'puja' | 'christmasNewYear' | 'monsoon'
  budget: number
  style: string
}

const copy = {
  en: {
    navExplore: 'Explore',
    navHow: 'How it works',
    navAgencies: 'For agencies',
    signIn: 'Agent desk',
    eyebrow: 'YOUR NEXT JOURNEY STARTS HERE',
    titleA: 'See more of the world.',
    titleB: 'Plan less of it.',
    subtitle:
      'Tell us where you want to go. Your AI travel companion turns your ideas and budget into a thoughtful trip plan.',
    start: 'Plan my trip',
    explore: 'Explore destinations',
    trusted: 'Made for curious travellers',
    planTitle: 'Build your trip',
    planSub: 'A few details. A whole lot of inspiration.',
    from: 'Starting from',
    destination: 'Where do you want to go?',
    departureDate: 'Departure date',
    dates: 'Trip duration',
    travellers: 'Travellers',
    budget: 'Total budget (₹)',
    style: 'Travel style',
    generate: 'Create my trip plan',
    flexible: 'I’m flexible with dates',
    styles: ['Balanced', 'Adventure', 'Relaxed', 'Family', 'Culture & food'],
    popular: 'Places worth dreaming about',
    popularSub: 'A little inspiration for your next escape.',
    viewAll: 'View all destinations',
    days: 'days',
    people: 'travellers',
    why: 'A better way to get there',
    whySub:
      'From first idea to final itinerary, bring the pieces of your trip together.',
    smart: 'Plans around your budget',
    smartText:
      'See estimated costs before you commit. Adjust your trip to match what you want to spend.',
    personal: 'Made for your kind of travel',
    personalText:
      'Family getaway, solo escape or a little adventure — shape the trip around you.',
    clear: 'Your trip, all in one place',
    clearText:
      'Keep your itinerary, budget and saved ideas together as your plans take shape.',
    sample: 'YOUR SAMPLE PLAN',
    itinerary: 'A taste of your itinerary',
    illustrative: 'Illustrative plan · Not live availability or prices',
    day1: 'Arrive & settle in',
    day1text:
      'Transfer to your stay, explore the local market and enjoy an easy evening.',
    day2: 'Find the mountain views',
    day2text:
      'Start early for a sunrise viewpoint, then discover the town at your own pace.',
    day3: 'Tea gardens & local flavours',
    day3text:
      'Visit a tea estate, meet local makers and leave room for an unhurried lunch.',
    estimated: 'Estimated trip budget',
    transport: 'Transport',
    stay: 'Stay',
    food: 'Food',
    activities: 'Activities',
    buffer: 'Flexibility buffer',
    note: 'Estimates are indicative only. Confirm current fares, hotel rates, opening hours and permits before booking.',
    footer: 'Thoughtful trips begin with a good plan.',
    footerSub: 'Travel Planner AI · Plan smarter. Travel better.',
    result: 'Your trip idea is ready',
    resultSub:
      'Here is a starter plan based on your inputs. This preview uses illustrative suggestions.',
    close: 'Close preview',
    edit: 'Edit trip',
    request: 'Create another plan',
    destinations: [
      'Digha',
      'Puri',
      'Darjeeling',
      'Kalimpong',
      'Gangtok',
      'Sundarbans',
      'Kashmir',
      'Andaman Islands',
      'Shillong',
      'Varanasi',
      'Shimla',
      'Manali',
      'Shantiniketan / Bolpur',
      'Bishnupur',
      'Dooars (Lataguri)',
      'Murshidabad',
      'Mayapur / Nabadwip',
      'Cooch Behar',
      'Purulia / Ayodhya Hills',
      'Mukutmanipur',
      'Jhargram',
      'Bakkhali',
      'Goa',
    ],
    destinationDesc: [
      'Sea beaches & coastal escapes',
      'Jagannath Temple, beaches & heritage',
      'Tea gardens & Himalayan views',
      'Eastern Himalayan hill town',
      'Himalayan monasteries',
      'Mangrove forest & waterways',
      'Himalayan valleys & lakes',
      'Tropical island escapes',
      'Meghalaya hill city',
      'Ghats & Ganga heritage',
      'Himachal hill town',
      'Kullu Valley & mountain escapes',
      'Tagore heritage, art and Baul culture',
      'Terracotta temples and Bishnupur gharana',
      'Forests, tea gardens and wildlife gateways',
      'Nawabi history and riverfront heritage',
      'Pilgrimage, river ghats and devotional culture',
      'Royal heritage and North Bengal culture',
      'Ayodhya Hills, waterfalls and rural nature',
      'Kangsabati reservoir and dam views',
      'Forests, heritage and local culture',
      'Quiet beaches and coastal escapes',
      'Coastal heritage and beach escapes',
    ],
    currency: 'INR',
  },
  bn: {
    navExplore: 'ঘুরে দেখুন',
    navHow: 'যেভাবে কাজ করে',
    navAgencies: 'এজেন্সির জন্য',
    signIn: 'এজেন্ট ডেস্ক',
    eyebrow: 'আপনার পরবর্তী ভ্রমণ শুরু হোক এখানে',
    titleA: 'আরও দেখুন পৃথিবী।',
    titleB: 'পরিকল্পনা হোক সহজ।',
    subtitle:
      'কোথায় যেতে চান বলুন। আপনার বাজেট ও পছন্দ অনুযায়ী AI তৈরি করবে সুন্দর ভ্রমণ পরিকল্পনা।',
    start: 'ভ্রমণ পরিকল্পনা করুন',
    explore: 'গন্তব্য দেখুন',
    trusted: 'ভ্রমণপ্রেমীদের জন্য',
    planTitle: 'আপনার ভ্রমণ সাজান',
    planSub: 'কয়েকটি তথ্য দিন, পরিকল্পনা তৈরি হবে।',
    from: 'যাত্রা শুরু',
    destination: 'কোথায় যেতে চান?',
    departureDate: 'যাত্রার তারিখ',
    dates: 'ভ্রমণের দিন',
    travellers: 'ভ্রমণকারী',
    budget: 'মোট বাজেট (₹)',
    style: 'ভ্রমণের ধরন',
    generate: 'ভ্রমণ পরিকল্পনা তৈরি করুন',
    flexible: 'তারিখ পরিবর্তন হতে পারে',
    styles: [
      'সামঞ্জস্যপূর্ণ',
      'অ্যাডভেঞ্চার',
      'আরামদায়ক',
      'পরিবার',
      'সংস্কৃতি ও খাবার',
    ],
    popular: 'ঘুরতে যাওয়ার স্বপ্নের ঠিকানা',
    popularSub: 'পরবর্তী ভ্রমণের জন্য কিছু অনুপ্রেরণা।',
    viewAll: 'সব গন্তব্য দেখুন',
    days: 'দিন',
    people: 'জন',
    why: 'ভ্রমণ পরিকল্পনা হোক আরও সহজ',
    whySub: 'প্রথম ভাবনা থেকে সম্পূর্ণ ভ্রমণসূচি—সব এক জায়গায়।',
    smart: 'বাজেট অনুযায়ী পরিকল্পনা',
    smartText: 'আগেই সম্ভাব্য খরচ দেখুন এবং নিজের বাজেট অনুযায়ী পরিকল্পনা বদলান।',
    personal: 'আপনার পছন্দের ভ্রমণ',
    personalText: 'পরিবার, একা বা অ্যাডভেঞ্চার—আপনার মতো করে সাজান।',
    clear: 'সব তথ্য এক জায়গায়',
    clearText: 'ভ্রমণসূচি, বাজেট ও পছন্দের জায়গা একসঙ্গে রাখুন।',
    sample: 'নমুনা ভ্রমণ পরিকল্পনা',
    itinerary: 'আপনার ভ্রমণসূচির ঝলক',
    illustrative: 'নমুনা পরিকল্পনা · লাইভ ভাড়া বা বুকিং নয়',
    day1: 'পৌঁছন ও বিশ্রাম',
    day1text: 'হোটেলে যান, স্থানীয় বাজার ঘুরুন এবং আরাম করে সন্ধ্যা কাটান।',
    day2: 'পাহাড়ের মনোরম দৃশ্য',
    day2text: 'সূর্যোদয়ের দৃশ্য দেখুন, তারপর নিজের মতো শহর ঘুরে দেখুন।',
    day3: 'চা বাগান ও স্থানীয় খাবার',
    day3text:
      'চা বাগান ঘুরুন, স্থানীয় মানুষের সঙ্গে পরিচিত হন এবং সময় নিয়ে দুপুরের খাবার খান।',
    estimated: 'আনুমানিক ভ্রমণ বাজেট',
    transport: 'যাতায়াত',
    stay: 'থাকা',
    food: 'খাবার',
    activities: 'ঘোরাঘুরি',
    buffer: 'অতিরিক্ত',
    note: 'খরচগুলি আনুমানিক। বুকিংয়ের আগে বর্তমান ভাড়া, হোটেলের মূল্য, সময়সূচি ও অনুমতি যাচাই করুন।',
    footer: 'ভালো ভ্রমণ শুরু হয় ভালো পরিকল্পনায়।',
    footerSub: 'Travel Planner AI · পরিকল্পনা সহজ, ভ্রমণ সুন্দর।',
    result: 'আপনার ভ্রমণের ধারণা তৈরি',
    resultSub: 'আপনার দেওয়া তথ্যের ভিত্তিতে একটি প্রাথমিক পরিকল্পনা।',
    close: 'বন্ধ করুন',
    edit: 'পরিবর্তন করুন',
    request: 'নতুন পরিকল্পনা',
    destinations: [
      'দিঘা',
      'পুরী',
      'দার্জিলিং',
      'কালিম্পং',
      'গ্যাংটক',
      'সুন্দরবন',
      'কাশ্মীর',
      'আন্দামান দ্বীপপুঞ্জ',
      'শিলং',
      'বারাণসী',
      'শিমলা',
      'মানালি',
      'শান্তিনিকেতন / বোলপুর',
      'বিষ্ণুপুর',
      'ডুয়ার্স (লাটাগুড়ি)',
      'মুর্শিদাবাদ',
      'মায়াপুর / নবদ্বীপ',
      'কোচবিহার',
      'পুরুলিয়া / অযোধ্যা পাহাড়',
      'মুকুটমণিপুর',
      'ঝাড়গ্রাম',
      'বকখালি',
      'গোয়া',
    ],
    destinationDesc: [
      'সমুদ্রসৈকত ও উপকূল',
      'জগন্নাথ মন্দির, সমুদ্রসৈকত ও ঐতিহ্য',
      'চা বাগান ও হিমালয়',
      'পূর্ব হিমালয়ের পাহাড়ি শহর',
      'হিমালয়ের মঠ',
      'ম্যানগ্রোভ বন ও নদীপথ',
      'হিমালয়ের উপত্যকা',
      'উষ্ণমণ্ডলীয় দ্বীপ',
      'মেঘালয়ের পাহাড়ি শহর',
      'ঘাট ও গঙ্গার ঐতিহ্য',
      'হিমাচলের পাহাড়ি শহর',
      'কুলু উপত্যকা ও পাহাড়',
      'রবীন্দ্র ঐতিহ্য, শিল্প ও বাউল সংস্কৃতি',
      'টেরাকোটা মন্দির ও বিষ্ণুপুর ঘরানা',
      'অরণ্য, চা-বাগান ও বন্যপ্রাণীর প্রবেশদ্বার',
      'নবাবি ইতিহাস ও নদীতীরের ঐতিহ্য',
      'তীর্থ, নদীর ঘাট ও বৈষ্ণব সংস্কৃতি',
      'রাজ ঐতিহ্য ও উত্তরবঙ্গের সংস্কৃতি',
      'অযোধ্যা পাহাড়, ঝরনা ও গ্রামীণ প্রকৃতি',
      'কংসাবতী জলাধার ও বাঁধের দৃশ্য',
      'অরণ্য, ঐতিহ্য ও স্থানীয় সংস্কৃতি',
      'নিরিবিলি সমুদ্রসৈকত ও উপকূল',
      'উপকূল, ঐতিহ্য ও সমুদ্রসৈকত',
    ],
    currency: 'INR',
  },
  hi: {
    navExplore: 'घूमें',
    navHow: 'कैसे काम करता है',
    navAgencies: 'एजेंसियों के लिए',
    signIn: 'एजेंट डेस्क',
    eyebrow: 'आपकी अगली यात्रा यहीं से शुरू',
    titleA: 'दुनिया को और करीब से देखें।',
    titleB: 'योजना आसान रखें।',
    subtitle:
      'बताइए कहाँ जाना है। आपका AI ट्रैवल साथी बजट और पसंद के अनुसार यात्रा योजना बनाएगा।',
    start: 'यात्रा की योजना बनाएं',
    explore: 'जगहें देखें',
    trusted: 'जिज्ञासु यात्रियों के लिए',
    planTitle: 'अपनी यात्रा बनाएं',
    planSub: 'कुछ जानकारी दें, योजना तैयार होगी।',
    from: 'कहाँ से',
    destination: 'कहाँ जाना चाहते हैं?',
    departureDate: 'यात्रा की तारीख',
    dates: 'यात्रा की अवधि',
    travellers: 'यात्री',
    budget: 'कुल बजट (₹)',
    style: 'यात्रा का अंदाज़',
    generate: 'मेरी यात्रा योजना बनाएं',
    flexible: 'तारीखें बदल सकती हैं',
    styles: ['संतुलित', 'रोमांच', 'आरामदायक', 'परिवार', 'संस्कृति और भोजन'],
    popular: 'सपनों जैसी जगहें',
    popularSub: 'आपकी अगली छुट्टी के लिए कुछ प्रेरणा।',
    viewAll: 'सभी जगहें देखें',
    days: 'दिन',
    people: 'यात्री',
    why: 'यात्रा की बेहतर शुरुआत',
    whySub: 'पहले विचार से पूरी यात्रा योजना तक, सब कुछ एक जगह।',
    smart: 'बजट के अनुसार योजना',
    smartText: 'पहले अनुमानित खर्च देखें और अपने बजट के अनुसार यात्रा बदलें।',
    personal: 'आपकी पसंद की यात्रा',
    personalText: 'परिवार, अकेले या रोमांच — यात्रा को अपने अनुसार बनाएं।',
    clear: 'आपकी यात्रा, एक जगह',
    clearText: 'यात्रा कार्यक्रम, बजट और पसंदीदा जगहें साथ रखें।',
    sample: 'नमूना यात्रा योजना',
    itinerary: 'आपकी यात्रा की एक झलक',
    illustrative: 'उदाहरण योजना · लाइव उपलब्धता या कीमत नहीं',
    day1: 'पहुंचें और आराम करें',
    day1text: 'ठहरने की जगह जाएं, स्थानीय बाजार देखें और आराम से शाम बिताएं।',
    day2: 'पहाड़ों के नज़ारे',
    day2text: 'सूर्योदय का नज़ारा देखें और फिर शहर को अपनी गति से घूमें।',
    day3: 'चाय बागान और स्थानीय स्वाद',
    day3text: 'चाय बागान जाएं, स्थानीय लोगों से मिलें और आराम से भोजन करें।',
    estimated: 'अनुमानित यात्रा बजट',
    transport: 'यातायात',
    stay: 'ठहरना',
    food: 'भोजन',
    activities: 'गतिविधियां',
    buffer: 'अतिरिक्त',
    note: 'ये केवल अनुमान हैं। बुकिंग से पहले वर्तमान किराया, होटल दर, समय और परमिट की पुष्टि करें।',
    footer: 'अच्छी यात्रा की शुरुआत अच्छी योजना से।',
    footerSub: 'Travel Planner AI · बेहतर योजना, बेहतर सफर।',
    result: 'आपकी यात्रा का विचार तैयार',
    resultSub: 'आपकी जानकारी पर आधारित एक शुरुआती योजना।',
    close: 'बंद करें',
    edit: 'बदलें',
    request: 'नई योजना',
    destinations: [
      'दीघा',
      'पुरी',
      'दार्जिलिंग',
      'कालिम्पोंग',
      'गंगटोक',
      'सुंदरबन',
      'कश्मीर',
      'अंडमान द्वीप',
      'शिलांग',
      'वाराणसी',
      'शिमला',
      'मनाली',
      'शांतिनिकेतन / बोलपुर',
      'बिष्णुपुर',
      'डुआर्स (लाटागुड़ी)',
      'मुर्शिदाबाद',
      'मायापुर / नवद्वीप',
      'कूचबिहार',
      'पुरुलिया / अयोध्या पहाड़ियाँ',
      'मुकुटमणिपुर',
      'झाड़ग्राम',
      'बक्खाली',
      'गोवा',
    ],
    destinationDesc: [
      'समुद्र तट और तटीय सैर',
      'जगन्नाथ मंदिर, समुद्र तट और विरासत',
      'चाय बागान और हिमालय',
      'पूर्वी हिमालय का पहाड़ी शहर',
      'हिमालयी मठ',
      'मैंग्रोव वन और जलमार्ग',
      'हिमालयी घाटियाँ',
      'उष्णकटिबंधीय द्वीप',
      'मेघालय का पहाड़ी शहर',
      'घाट और गंगा की विरासत',
      'हिमाचल का पहाड़ी शहर',
      'कुल्लू घाटी और पहाड़',
      'टैगोर विरासत, कला और बाउल संस्कृति',
      'टेराकोटा मंदिर और बिष्णुपुर घराना',
      'वन, चाय बागान और वन्यजीव क्षेत्र',
      'नवाबी इतिहास और नदी किनारे की विरासत',
      'तीर्थ, नदी घाट और भक्ति संस्कृति',
      'राजसी विरासत और उत्तर बंगाल की संस्कृति',
      'अयोध्या पहाड़ियाँ, झरने और ग्रामीण प्रकृति',
      'कांग्साबती जलाशय और बांध के दृश्य',
      'वन, विरासत और स्थानीय संस्कृति',
      'शांत समुद्र तट और तटीय सैर',
      'तटीय विरासत और समुद्र तट',
    ],
    currency: 'INR',
  },
  Shillong: {
    history:
      'Shillong is the capital of Meghalaya, a hill city shaped by Khasi heritage and its role as a regional cultural and administrative centre.',
    culture:
      'Respect Khasi customs and community-owned spaces. Local music, markets and food are important parts of the city experience.',
    food: 'Explore Khasi and northeastern cuisine at established eateries; ask about ingredients and spice levels.',
    attractions:
      'Ward’s Lake, Shillong Peak (subject to access and weather), Don Bosco Museum, Police Bazaar and nearby viewpoints. Treat Cherrapunji/Sohra and Dawki as separate excursions, not quick city stops.',
    experience:
      'Allow a light arrival day and plan one focused city day. Check weather, road conditions and current access before excursions.',
  },
  Varanasi: {
    history:
      'Varanasi is a historic city on the Ganga in Uttar Pradesh and an important centre of Hindu pilgrimage, learning and craft traditions.',
    culture:
      'The ghats and old-city lanes are active religious and residential spaces. Dress respectfully, follow local guidance and ask before photographing people or rituals.',
    food: 'Try regional vegetarian dishes and sweets from reputable establishments; check hygiene and current food rules.',
    attractions:
      'Kashi Vishwanath Temple (subject to current entry and security rules), Dashashwamedh Ghat, Assi Ghat, Sarnath and the Ganga riverfront.',
    experience:
      'Keep temple visits conditional on current access rules. Plan a separate half-day for Sarnath and avoid overloading narrow-lane transfers.',
  },
  Shimla: {
    history:
      'Shimla is the capital of Himachal Pradesh and a former summer capital of British India, known for its colonial-era hill-town architecture.',
    culture:
      'The Ridge, Mall Road and nearby neighbourhoods combine heritage tourism with a working hill-city environment.',
    food: 'Explore Himachali dishes and local cafes; verify opening hours and seasonal availability.',
    attractions:
      'The Ridge, Mall Road, Christ Church, Viceregal Lodge (check visitor access), Jakhoo area and Kalka–Shimla railway experience subject to ticket availability.',
    experience:
      'Use a relaxed first day for arrival. Check weather, traffic restrictions, road conditions and railway operations before fixing day-wise plans.',
  },
  Manali: {
    history:
      'Manali is a Himalayan resort town in Himachal Pradesh in the Kullu Valley, with strong links to local mountain communities and tourism.',
    culture:
      'Respect local village customs, temples and environmental rules. Keep high-altitude and outdoor activities conditional on weather and operator safety.',
    food: 'Try Himachali cuisine and local cafes; confirm current operating status and hygiene.',
    attractions:
      'Hadimba Devi Temple, Manu Temple area, Old Manali, Vashisht and the Kullu Valley. Solang Valley and Rohtang/Atal Tunnel excursions require separate route, permit and weather checks.',
    experience:
      'Do not combine distant excursions in one day. Keep snow, paragliding, rafting and high-mountain access conditional on official advisories and authorised operators.',
  },

  'Shantiniketan / Bolpur': {
    history:
      'Shantiniketan grew around Rabindranath Tagore’s educational and cultural vision; the Visva-Bharati campus is a major heritage and learning destination.',
    culture:
      'Explore Tagore heritage, open-air learning traditions, local crafts and Baul music respectfully. Check campus visitor rules and museum schedules.',
    food: 'Try Bengali home-style meals and local snacks in established eateries; verify opening hours and hygiene.',
    attractions:
      'Visva-Bharati campus areas open to visitors, Uttarayan complex subject to access, Kala Bhavana surroundings, Amar Kutir and Sonajhuri Haat on operating days.',
    experience:
      'Plan a culture-led 2–3 day stay. Haat schedules and campus access can vary; avoid promising entry to restricted university buildings.',
  },
  Bishnupur: {
    history:
      'Bishnupur in Bankura is renowned for its Malla-era heritage and distinctive terracotta temple architecture.',
    culture:
      'The town is known for terracotta craft, Baluchari silk and Bishnupur gharana music.',
    food: 'Explore local Bengali cuisine and traditional sweets from established shops.',
    attractions:
      'Rasmancha, Jor Bangla Temple, Shyam Rai Temple, Madan Mohan Temple and local craft outlets; confirm monument timings and conservation restrictions.',
    experience:
      'A relaxed 2-day heritage circuit works best; allow time between monuments and keep craft-shopping optional.',
  },
  'Dooars (Lataguri)': {
    history:
      'The Dooars is a forested foothill region of North Bengal, with gateways to protected landscapes and tea-growing areas.',
    culture:
      'The region includes diverse communities and tea-garden settlements. Follow forest department and community guidance.',
    food: 'Try North Bengal and regional Bengali meals at registered stays and established eateries.',
    attractions:
      'Lataguri and the Gorumara landscape, Jaldapara region and tea-garden viewpoints. Safaris and protected-area access are subject to official permits, zone allocation and availability.',
    experience:
      'Keep safari bookings with authorised forest channels only. Never promise wildlife sightings; plan separate days for distant forest gateways and check seasonal closures.',
  },
  Murshidabad: {
    history:
      'Murshidabad was a historic capital of Bengal under the Nawabs and preserves important eighteenth-century heritage.',
    culture:
      'The district is associated with Nawabi history, silk weaving, riverine trade and Bengali cultural traditions.',
    food: 'Explore local Bengali cuisine and the district’s well-known traditional sweets at reputable shops.',
    attractions:
      'Hazarduari Palace Museum, Nizamat Imambara, Katra Mosque, Kathgola gardens and historic riverfront areas; verify museum closure days and ticket rules.',
    experience:
      'A 2–3 day heritage trip allows time for the major monuments. Check official museum notices before fixing the visit sequence.',
  },
  'Mayapur / Nabadwip': {
    history:
      'Mayapur and Nabadwip are important religious and cultural centres in Nadia, associated with the life and teachings of Chaitanya Mahaprabhu.',
    culture:
      'Respect temple customs, dress guidance, photography rules and crowd-management instructions.',
    food: 'Vegetarian and temple-style meals are widely associated with the pilgrimage experience; confirm meal service times.',
    attractions:
      'ISKCON Mayapur campus, Nabadwip’s historic temples and ghats, and river crossings where operating.',
    experience:
      'Plan a 1–2 day pilgrimage with realistic ferry/road transfer buffers. Confirm temple schedules and river transport locally.',
  },
  'Cooch Behar': {
    history:
      'Cooch Behar is a North Bengal heritage town associated with the former Koch kingdom and its distinctive royal architecture.',
    culture:
      'The town reflects Rajbanshi and wider North Bengal traditions, local markets and regional food culture.',
    food: 'Try North Bengal Bengali dishes at established local eateries; check current opening times.',
    attractions:
      'Cooch Behar Palace, Madan Mohan Temple, Sagar Dighi and nearby heritage sites; confirm palace museum access and weekly closures.',
    experience:
      'A 1–2 day heritage visit can be combined with a separately routed North Bengal itinerary, but do not compress long inter-district transfers into a sightseeing day.',
  },
  Goa: {
    history:
      'Goa is a coastal state on India’s west coast with a layered history shaped by maritime trade and Portuguese-era heritage. Old Goa’s churches and convents form a UNESCO World Heritage site.',
    culture:
      'Goa’s Konkani-speaking communities have Hindu, Christian and other cultural traditions. Respect worship spaces, village customs and local rules at heritage sites.',
    food: 'Explore Goan dishes such as fish curry rice, xacuti, cafreal, sorpotel and bebinca at established eateries. Ask about ingredients, allergens and dietary preferences.',
    attractions:
      'North Goa: Fort Aguada, Candolim, Calangute, Baga, Anjuna and Vagator. Panaji / Old Goa: Fontainhas, Basilica of Bom Jesus and Se Cathedral. South Goa: Colva, Benaulim, Agonda and Palolem. Dudhsagar and inland heritage/nature sites need separate transfer and access checks.',
    experience:
      'Plan Goa by geographic clusters rather than crossing the state repeatedly. Keep arrival and departure days light, compare local taxi and rental options, and verify seasonal operations, access and safety notices before travel.',
  },
}

const places = [
  {
    name: 'Digha',
    country: 'West Bengal, India',
    image:
      'https://commons.wikimedia.org/wiki/Special:FilePath/Digha_Sea_Beach.jpg',
    icon: Palmtree,
    tag: 'Bengal beach escape',
  },
  {
    name: 'Puri',
    country: 'Odisha, India',
    image:
      'https://commons.wikimedia.org/wiki/Special:FilePath/Jagannath_temple_Puri.jpg',
    icon: Palmtree,
    tag: 'Pilgrimage & coastline',
  },
  {
    name: 'Darjeeling',
    country: 'West Bengal, India',
    image:
      'https://luxevista.in/wp-content/uploads/2025/02/Darjeeling-Himalayan-Railway-Darjeeling-1024x683.png',
    icon: Mountain,
    tag: 'Mountain escape',
  },
  {
    name: 'Kalimpong',
    country: 'West Bengal, India',
    image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Deolo.jpg',
    icon: Mountain,
    tag: 'Eastern Himalaya',
  },
  {
    name: 'Gangtok',
    country: 'Sikkim, India',
    image: 'https://www.felixferiatravel.com/images/1758004487Gangtok.jpeg',
    icon: Mountain,
    tag: 'Himalayan views',
  },
  {
    name: 'Sundarbans',
    country: 'West Bengal, India',
    image:
      'https://www.holidify.com/images/cmsuploads/compressed/Beauty_of_sundarban_04_20220509173753.jpg',
    icon: Palmtree,
    tag: 'Mangrove delta',
  },
  {
    name: 'Kashmir',
    country: 'India',
    image:
      'https://upload.wikimedia.org/wikipedia/commons/thumb/3/31/Houseboat-_Dal_Lake%2C_srinagar_Kashmir.JPG/1280px-Houseboat-_Dal_Lake%2C_srinagar_Kashmir.JPG',
    icon: Mountain,
    tag: 'Valley landscapes',
  },
  {
    name: 'Andaman Islands',
    country: 'India',
    image:
      'https://taj-exotica-resort-spa-andamans-havelock-island.o-hotel.in/data/Photos/OriginalPhoto/15570/1557098/1557098401/Taj-Exotica-Resort-Spa-Andamans-Radhanagar-beach-Beach.JPEG',
    icon: Palmtree,
    tag: 'Island escape',
  },
  {
    name: 'Shillong',
    country: 'Meghalaya, India',
    image:
      'https://s7ap1.scene7.com/is/image/incredibleindia/umium-lake-shillong-tri-hero?qlt=82&ts=1727165717882&wid=800',
    icon: Mountain,
    tag: 'Green escapes',
  },
  {
    name: 'Varanasi',
    country: 'Uttar Pradesh, India',
    image:
      'https://cdn.audleytravel.com/1050/750/79/209236-the-ghats-varanasi.jpg',
    icon: Compass,
    tag: 'Spiritual heritage',
  },
  {
    name: 'Shimla',
    country: 'Himachal Pradesh, India',
    image:
      'https://cdn.kimkim.com/files/a/images/6ea2f6e9d12cc55eba916ead3bb19ad2b6cf771d/big-0200652ce3cdf11819464f9cfd7aefc4.jpg',
    icon: Mountain,
    tag: 'Hill station',
  },
  {
    name: 'Manali',
    country: 'Himachal Pradesh, India',
    image:
      'https://instahimachal.com/wp-content/uploads/2022/05/view-of-the-seven-sisters-Peak-Mountains-Solang-Valley-Manali-2048x1152.jpeg',
    icon: Mountain,
    tag: 'Mountain adventure',
  },
  {
    name: 'Shantiniketan / Bolpur',
    country: 'West Bengal, India',
    image:
      'https://commons.wikimedia.org/wiki/Special:FilePath/INSIDE%20VIEW%20UPASANA%20GRIHA%20SANTINIKETAN%20VISVA%20BHARATI.jpg',
    icon: Compass,
    tag: 'Tagore heritage, art and Baul culture',
  },
  {
    name: 'Bishnupur',
    country: 'West Bengal, India',
    image:
      'https://commons.wikimedia.org/wiki/Special:FilePath/Jore%20Bangla%20Temple.Bishnupur.jpg',
    icon: Compass,
    tag: 'Terracotta temples and Bishnupur gharana',
  },
  {
    name: 'Dooars (Lataguri)',
    country: 'West Bengal, India',
    image:
      'https://commons.wikimedia.org/wiki/Special:FilePath/Gorumara%20National%20Park%20-%20Lataguri%20-%20Jalpaiguri%2020211218%20130411.jpg',
    icon: Palmtree,
    tag: 'Forests, tea gardens and wildlife gateways',
  },
  {
    name: 'Murshidabad',
    country: 'West Bengal, India',
    image:
      'https://commons.wikimedia.org/wiki/Special:FilePath/Hazarduari_Palace_Murshidabad.jpg',
    icon: Compass,
    tag: 'Nawabi history and riverfront heritage',
  },
  {
    name: 'Mayapur / Nabadwip',
    country: 'West Bengal, India',
    image:
      'https://commons.wikimedia.org/wiki/Special:FilePath/ISKCON_Mayapur.jpg',
    icon: Compass,
    tag: 'Pilgrimage, river ghats and devotional culture',
  },
  {
    name: 'Cooch Behar',
    country: 'West Bengal, India',
    image:
      'https://commons.wikimedia.org/wiki/Special:FilePath/COOCH%20BEHAR%20PALACE.jpg',
    icon: Compass,
    tag: 'Royal heritage and North Bengal culture',
  },
  {
    name: 'Purulia / Ayodhya Hills',
    country: 'West Bengal, India',
    image:
      'https://commons.wikimedia.org/wiki/Special:FilePath/Ayodha%20Hills.jpg',
    icon: Mountain,
    tag: 'Rocky hills, forests and rural escapes',
  },
  {
    name: 'Mukutmanipur',
    country: 'West Bengal, India',
    image:
      'https://commons.wikimedia.org/wiki/Special:FilePath/Mukutmanipur%20dam.jpg',
    icon: Palmtree,
    tag: 'Dam, reservoir and quiet nature',
  },
  {
    name: 'Jhargram',
    country: 'West Bengal, India',
    image:
      'https://commons.wikimedia.org/wiki/Special:FilePath/Jhargram%20Palace.jpg',
    icon: Compass,
    tag: 'Forest heritage and tribal culture',
  },
  {
    name: 'Bakkhali',
    country: 'West Bengal, India',
    image:
      'https://commons.wikimedia.org/wiki/Special:FilePath/Bakkhali_Beach.jpg',
    icon: Palmtree,
    tag: 'Quiet coastal and beach getaway',
  },
  {
    name: 'Goa',
    country: 'Goa, India',
    image: 'https://commons.wikimedia.org/wiki/Special:FilePath/FortAguada.jpg',
    icon: Palmtree,
    tag: 'Coastal heritage and beach escapes',
  },
]

const destinationGuides: Record<
  string,
  {
    history: string
    culture: string
    food: string
    attractions: string
    experience: string
  }
> = {
  'Purulia / Ayodhya Hills': {
    history:
      'Purulia is a western West Bengal district known for its distinctive landscape, rural heritage and Chhau dance traditions.',
    culture:
      'Explore local communities and regional culture respectfully; check local event dates rather than assuming performances are available.',
    food: 'Try regional Bengali and local village-style meals from established eateries; confirm availability and hygiene.',
    attractions:
      'Ayodhya Hills, Bamni Falls, Turga Falls and nearby village landscapes, subject to weather, access and local conditions.',
    experience:
      'Plan a nature-focused stay with realistic road buffers. Waterfalls and forest trails can be seasonal; avoid unsafe rocks, pools and closed areas.',
  },
  Mukutmanipur: {
    history:
      'Mukutmanipur in Bankura district is known for the Kangsabati reservoir and dam landscape.',
    culture:
      'A quiet regional getaway with nearby rural and local craft traditions.',
    food: 'Choose established local eateries and confirm operating hours and menu availability.',
    attractions:
      'Mukutmanipur Dam, reservoir viewpoints and nearby Bankura countryside; boat services, if offered, require on-site safety and schedule confirmation.',
    experience:
      'Keep the plan relaxed around reservoir viewpoints and sunset where permitted. Do not assume boat rides, fares or water access are available.',
  },
  Jhargram: {
    history:
      'Jhargram is a forested district in south-western West Bengal with a distinctive royal and regional history.',
    culture:
      'The area is associated with Adivasi communities and local traditions; approach cultural visits respectfully and use authorised local guides.',
    food: 'Explore regional Bengali and tribal-influenced cuisine at established eateries; verify current availability.',
    attractions:
      'Jhargram Raj Palace area, Jhargram Deer Park subject to current access, and nearby forest and rural landscapes.',
    experience:
      'Combine heritage and nature at an unhurried pace. Forest access, wildlife viewing and park opening are conditional on official local guidance.',
  },
  Bakkhali: {
    history:
      'Bakkhali is a coastal destination in South 24 Parganas, West Bengal, known for its quieter beach setting.',
    culture:
      'A small coastal holiday area with fishing communities and local markets.',
    food: 'Try local Bengali coastal food at reputable establishments and check hygiene and availability.',
    attractions:
      'Bakkhali Beach, Frasergunj and Henry’s Island where access is officially permitted.',
    experience:
      'Plan a calm coastal break with tide, weather and local safety guidance. Never promise safe swimming, beach driving or boat activities.',
  },
  Digha: {
    history:
      'Digha is a coastal destination in East Midnapore, West Bengal, known for its beaches and seaside holiday stays.',
    culture:
      'A popular Bengali seaside break with local fishing communities, coastal markets and family-oriented beach tourism.',
    food: 'Try local Bengali meals and fresh coastal seafood from reputable eateries; check hygiene and current availability.',
    attractions:
      'New Digha, Old Digha, Marine Aquarium and Regional Centre, and nearby coastal viewpoints.',
    experience:
      'Enjoy a relaxed beach visit, sunrise or sunset views where safe, and a short family-friendly coastal break.',
  },
  Puri: {
    history:
      'Puri is a major coastal pilgrimage city in Odisha, closely associated with the Jagannath Temple and the annual Rath Yatra.',
    culture:
      'The city blends temple traditions, Odia culture, religious pilgrimage and a long-standing seaside holiday culture.',
    food: 'Explore Odia cuisine and local vegetarian food; follow temple food rules and verify current access arrangements.',
    attractions:
      'Shree Jagannath Temple (subject to visitor rules), Puri Beach, and day trips to Konark and Chilika when time permits.',
    experience:
      'Combine a respectful temple visit with coastal time and a separately planned excursion to nearby heritage or nature sites.',
  },
  Kalimpong: {
    history:
      'Kalimpong is a hill town in the eastern Himalayas of West Bengal, shaped by historic trade links, colonial-era institutions and mountain communities.',
    culture:
      'The town reflects Lepcha, Bhutia, Nepali and Tibetan cultural influences, with Buddhist monasteries, local markets, traditional crafts and flower-growing heritage.',
    food: 'Explore momos, thukpa, sel roti and local Nepali, Tibetan and Bhutanese-influenced dishes. Check current opening and hygiene standards at individual eateries.',
    attractions:
      'Deolo Hill, Durpin Dara and Zang Dhok Palri Phodang Monastery, Pine View Nursery, Morgan House, Mangal Dham and the Kalimpong Science Centre.',
    experience:
      'Enjoy a relaxed hill-town stay, monastery visits, nursery and heritage stops, local food and viewpoints. Keep village excursions such as Pedong, Lava or Loleygaon as separate full-day options after checking road conditions.',
  },
  Darjeeling: {
    history:
      'A hill town shaped by Himalayan trade, tea cultivation and the Darjeeling Himalayan Railway, a UNESCO World Heritage mountain railway.',
    culture:
      'A vibrant mix of Nepali, Lepcha, Bhutia and Bengali influences, with monasteries, local festivals and tea-estate heritage.',
    food: 'Try momos, thukpa, traditional Nepali dishes and locally grown Darjeeling tea.',
    attractions:
      'Tiger Hill, Batasia Loop, Ghoom Monastery, Himalayan Mountaineering Institute and tea estates.',
    experience:
      'Ride the heritage toy train, visit a tea estate and enjoy clear-day views of Kanchenjunga.',
  },
  Gangtok: {
    history:
      'Gangtok is the capital of Sikkim, set in the eastern Himalayas and serving as a gateway to mountain landscapes and high-altitude excursions.',
    culture:
      'Sikkim’s communities include Nepali, Bhutia and Lepcha traditions, with Buddhist monasteries, local festivals and mountain-town markets.',
    food: 'Try momos, thukpa, sel roti and local Sikkimese or Nepali dishes. Ask about ingredients and dietary needs at individual restaurants.',
    attractions:
      'MG Marg, Enchey Monastery, Namgyal Institute of Tibetology, Tashi View Point and separately planned excursions toward Tsomgo Lake or other protected high-altitude areas.',
    experience:
      'Keep the first day light for acclimatisation. High-altitude excursions require current permit, weather, road and health checks; do not assume every visitor can access every route.',
  },
  Sundarbans: {
    history:
      'The Sundarbans is a vast tidal mangrove landscape shared by India and Bangladesh and recognised for its distinctive delta ecology.',
    culture:
      'Life in the Indian Sundarbans is closely connected with rivers, fishing, honey collection, boat travel and resilient island communities.',
    food: 'Choose hygienic, locally operated stays and enjoy regional Bengali meals. Confirm meal arrangements and drinking-water availability before departure.',
    attractions:
      'Sajnekhali interpretation and watchtower area, authorised boat routes, mangrove creeks and village or nature experiences offered by permitted local operators.',
    experience:
      'Plan around tides, daylight and authorised boat itineraries. Use registered operators and trained guides; wildlife sightings are never guaranteed and visitors must follow forest rules.',
  },
  Kashmir: {
    history:
      'The Kashmir Valley has a long history shaped by Himalayan trade routes, craft traditions, gardens, scholarship and diverse cultural influences.',
    culture:
      'Kashmiri hospitality, papier-mâché, carpet weaving, woodcraft, music and seasonal food traditions are important parts of the region’s identity.',
    food: 'Explore Kashmiri wazwan where appropriate, kahwa, dum aloo and vegetarian options. Confirm ingredients and dietary requirements with the restaurant.',
    attractions:
      'Srinagar’s Dal Lake and Mughal gardens, the old city, Gulmarg and Pahalgam as separate excursions subject to current access and weather.',
    experience:
      'Use Srinagar as a flexible base and avoid overloading the itinerary with long mountain transfers. Check official travel advisories, road status and local operating conditions before each excursion.',
  },
  Andaman: {
    history:
      'The Andaman and Nicobar Islands are an island territory in the Bay of Bengal with a complex maritime, colonial and Indigenous history.',
    culture:
      'Port Blair and the inhabited islands have distinct island communities and histories. Indigenous communities are protected; visitors must respect restricted areas and never seek unauthorised contact.',
    food: 'Enjoy island-style seafood and Indian regional meals from reputable establishments; confirm availability, hygiene and dietary needs on each island.',
    attractions:
      'Sri Vijaya Puram (Port Blair), Cellular Jail, Swaraj Dweep (Havelock), Shaheed Dweep (Neil) and approved beaches or marine activities subject to local permissions.',
    experience:
      'This is an air-and-sea itinerary, not a road journey from Kolkata. Plan inter-island ferries with generous buffers; ferry schedules, weather, permits and activity availability must be reconfirmed.',
  },
  Goa: {
    history:
      'Goa has a long maritime history and a strong Portuguese colonial legacy, visible in its churches, forts and old quarters.',
    culture:
      'Konkani traditions, Indo-Portuguese architecture, music, village festivals and a lively coastal way of life.',
    food: 'Explore Goan fish curry, xacuti, bebinca and local vegetarian Konkani cuisine.',
    attractions:
      'Old Goa churches, Fort Aguada, Panaji’s Fontainhas quarter and the beaches of North and South Goa.',
    experience:
      'Explore a heritage quarter, visit a spice plantation or enjoy a responsible guided coastal experience.',
  },
  Jaipur: {
    history:
      'Founded in 1727 by Maharaja Sawai Jai Singh II, Jaipur is known for its planned historic city and royal heritage.',
    culture:
      'Rajasthani crafts, block printing, blue pottery, folk music, traditional markets and palace architecture.',
    food: 'Taste dal baati churma, ghewar, pyaaz kachori and other Rajasthani specialties.',
    attractions:
      'Amber Fort, Hawa Mahal, City Palace, Jantar Mantar and the historic bazaars.',
    experience:
      'Visit a craft workshop, explore the old city on foot and learn about traditional block printing.',
  },
  Kerala: {
    history:
      'Kerala’s history is connected with Indian Ocean spice trade, ancient ports and diverse religious and cultural communities.',
    culture:
      'Known for Kathakali, Theyyam, temple festivals, Ayurveda traditions, coir crafts and Malayalam literature.',
    food: 'Try appam with stew, puttu and kadala curry, Kerala sadya and regional seafood dishes.',
    attractions:
      'Alleppey backwaters, Fort Kochi, Munnar tea country, Periyar and heritage temples.',
    experience:
      'Take a locally operated backwater cruise, visit a tea garden or attend a cultural performance.',
  },
}

type DestinationResearch = {
  title: string
  extract: string
  url: string
  description?: string
}
type TravelGuideResult = { title: string; extract: string; url: string }

function canonicalDestinationName(value: string): string {
  const aliases: Record<string, string> = {
    কালিম্পং: 'Kalimpong',
    कालिम्पोंग: 'Kalimpong',
    দিঘা: 'Digha',
    দীঘা: 'Digha',
    दीघा: 'Digha',
    পুরী: 'Puri',
    পুরি: 'Puri',
    पुरी: 'Puri',
    দার্জিলিং: 'Darjeeling',
    दार्जिलिंग: 'Darjeeling',
    শিলং: 'Shillong',
    শিলাং: 'Shillong',
    शिलांग: 'Shillong',
    বারাণসী: 'Varanasi',
    वाराणसी: 'Varanasi',
    শিমলা: 'Shimla',
    शिमला: 'Shimla',
    মানালি: 'Manali',
    मनाली: 'Manali',
    গোয়া: 'Goa',
    गोवा: 'Goa',
  }
  const trimmed = value.trim()
  return aliases[trimmed.toLowerCase()] || aliases[trimmed] || trimmed
}

// Keep the planner picker aligned with every destination card and the
// Apps Script-supported India destination catalogue. Some destinations do not
// yet have deterministic fares; those must show the unsupported-rate message,
// never a fabricated zero-cost estimate.
const completedDestinationOptions: Record<
  Lang,
  { value: string; label: string }[]
> = {
  en: [
    { value: 'Digha', label: 'Digha' },
    { value: 'Puri', label: 'Puri' },
    { value: 'Darjeeling', label: 'Darjeeling' },
    { value: 'Kalimpong', label: 'Kalimpong' },
    { value: 'Gangtok', label: 'Gangtok / Sikkim' },
    { value: 'Sundarbans', label: 'Sundarbans' },
    { value: 'Kashmir', label: 'Kashmir' },
    { value: 'Andaman', label: 'Andaman Islands' },
    { value: 'Shillong', label: 'Shillong' },
    { value: 'Varanasi', label: 'Varanasi' },
    { value: 'Shimla', label: 'Shimla' },
    { value: 'Manali', label: 'Manali' },
    { value: 'Shantiniketan / Bolpur', label: 'Shantiniketan / Bolpur' },
    { value: 'Bishnupur', label: 'Bishnupur' },
    { value: 'Dooars (Lataguri)', label: 'Dooars (Lataguri)' },
    { value: 'Murshidabad', label: 'Murshidabad' },
    { value: 'Mayapur / Nabadwip', label: 'Mayapur / Nabadwip' },
    { value: 'Cooch Behar', label: 'Cooch Behar' },
    { value: 'Purulia / Ayodhya Hills', label: 'Purulia / Ayodhya Hills' },
    { value: 'Mukutmanipur', label: 'Mukutmanipur' },
    { value: 'Jhargram', label: 'Jhargram' },
    { value: 'Bakkhali', label: 'Bakkhali' },
    { value: 'Goa', label: 'Goa' },
  ],
  bn: [
    { value: 'Digha', label: 'দিঘা' },
    { value: 'Puri', label: 'পুরী' },
    { value: 'Darjeeling', label: 'দার্জিলিং' },
    { value: 'Kalimpong', label: 'কালিম্পং' },
    { value: 'Gangtok', label: 'গ্যাংটক / সিকিম' },
    { value: 'Sundarbans', label: 'সুন্দরবন' },
    { value: 'Kashmir', label: 'কাশ্মীর' },
    { value: 'Andaman', label: 'আন্দামান দ্বীপপুঞ্জ' },
    { value: 'Shillong', label: 'শিলং' },
    { value: 'Varanasi', label: 'বারাণসী' },
    { value: 'Shimla', label: 'শিমলা' },
    { value: 'Manali', label: 'মানালি' },
    { value: 'Shantiniketan / Bolpur', label: 'শান্তিনিকেতন / বোলপুর' },
    { value: 'Bishnupur', label: 'বিষ্ণুপুর' },
    { value: 'Dooars (Lataguri)', label: 'ডুয়ার্স (লাটাগুড়ি)' },
    { value: 'Murshidabad', label: 'মুর্শিদাবাদ' },
    { value: 'Mayapur / Nabadwip', label: 'মায়াপুর / নবদ্বীপ' },
    { value: 'Cooch Behar', label: 'কোচবিহার' },
    { value: 'Purulia / Ayodhya Hills', label: 'পুরুলিয়া / অযোধ্যা পাহাড়' },
    { value: 'Mukutmanipur', label: 'মুকুটমণিপুর' },
    { value: 'Jhargram', label: 'ঝাড়গ্রাম' },
    { value: 'Bakkhali', label: 'বকখালি' },
    { value: 'Goa', label: 'গোয়া' },
  ],
  hi: [
    { value: 'Digha', label: 'दीघा' },
    { value: 'Puri', label: 'पुरी' },
    { value: 'Darjeeling', label: 'दार्जिलिंग' },
    { value: 'Kalimpong', label: 'कालिम्पोंग' },
    { value: 'Gangtok', label: 'गंगटोक / सिक्किम' },
    { value: 'Sundarbans', label: 'सुंदरबन' },
    { value: 'Kashmir', label: 'कश्मीर' },
    { value: 'Andaman', label: 'अंडमान द्वीपसमूह' },
    { value: 'Shillong', label: 'शिलांग' },
    { value: 'Varanasi', label: 'वाराणसी' },
    { value: 'Shimla', label: 'शिमला' },
    { value: 'Manali', label: 'मनाली' },
    { value: 'Shantiniketan / Bolpur', label: 'शांतिनिकेतन / बोलपुर' },
    { value: 'Bishnupur', label: 'बिष्णुपुर' },
    { value: 'Dooars (Lataguri)', label: 'डुआर्स (लाटागुड़ी)' },
    { value: 'Murshidabad', label: 'मुर्शिदाबाद' },
    { value: 'Mayapur / Nabadwip', label: 'मायापुर / नवद्वीप' },
    { value: 'Cooch Behar', label: 'कूचबिहार' },
    { value: 'Purulia / Ayodhya Hills', label: 'पुरुलिया / अयोध्या पहाड़ियाँ' },
    { value: 'Mukutmanipur', label: 'मुकुटमणिपुर' },
    { value: 'Jhargram', label: 'झाड़ग्राम' },
    { value: 'Bakkhali', label: 'बक्खाली' },
    { value: 'Goa', label: 'गोवा' },
  ],
}

type SampleDay = { title: string; description: string }
type DestinationSamplePlan = {
  image: string
  alt: string
  caption: string
  days: Record<Lang, [SampleDay, SampleDay, SampleDay]>
}

const destinationSamplePlans: Record<string, DestinationSamplePlan> = {
  Goa: {
    image: 'https://commons.wikimedia.org/wiki/Special:FilePath/FortAguada.jpg',
    alt: 'Fort Aguada overlooking the Arabian Sea',
    caption: 'Fort Aguada, North Goa',
    days: {
      en: [
        {
          title: 'Arrive in Goa & settle in',
          description:
            'Arrive at Dabolim or Manohar International Airport, transfer to your stay and keep the first evening local. Match the transfer to your actual airport and accommodation area.',
        },
        {
          title: 'North Goa heritage & coast',
          description:
            'Group Fort Aguada, Candolim and one or two nearby beaches such as Calangute or Anjuna. Check monument access, road conditions and beach flags; do not enter the sea when warned.',
        },
        {
          title: 'Panaji / Old Goa or South Goa & departure',
          description:
            'Choose either Panaji and Old Goa heritage OR a South Goa coastal area such as Colva or Palolem, depending on your departure airport and time. Do not combine distant clusters in a rushed day.',
        },
      ],
      bn: [
        {
          title: 'গোয়ায় পৌঁছে হোটেলে ওঠা',
          description:
            'Dabolim অথবা Manohar International Airport-এ পৌঁছে নিজের হোটেলে যান। কোন বিমানবন্দরে নামছেন এবং হোটেল কোথায়—তার ভিত্তিতে গাড়ির ব্যবস্থা করুন। প্রথম দিন হালকা রাখুন।',
        },
        {
          title: 'উত্তর গোয়া: ঐতিহ্য ও সমুদ্রতট',
          description:
            'Fort Aguada, Candolim এবং কাছাকাছি Calangute অথবা Anjuna-র মধ্যে এক-দুটি জায়গা বেছে নিন। দুর্গে প্রবেশের নিয়ম, রাস্তার অবস্থা ও সমুদ্রসৈকতের সতর্কতা যাচাই করুন। নিষেধ থাকলে সমুদ্রে নামবেন না।',
        },
        {
          title: 'পানাজি–ওল্ড গোয়া অথবা দক্ষিণ গোয়া ও ফেরা',
          description:
            'ফেরার সময় ও বিমানবন্দরের অবস্থান অনুযায়ী Panaji ও Old Goa-র ঐতিহ্যস্থল অথবা Colva/Palolem-এর মতো দক্ষিণ গোয়ার একটি এলাকা বেছে নিন। দূরের দুই অঞ্চল একই দিনে তাড়াহুড়ো করে ঘুরবেন না।',
        },
      ],
      hi: [
        {
          title: 'गोवा पहुँचें और होटल में ठहरें',
          description:
            'डाबोलिम या मनोहर अंतरराष्ट्रीय हवाई अड्डे पर पहुँचें और अपने होटल तक जाएँ। वास्तविक हवाई अड्डे और होटल के स्थान के अनुसार स्थानीय वाहन चुनें। पहला दिन हल्का रखें।',
        },
        {
          title: 'उत्तर गोवा: विरासत और समुद्र तट',
          description:
            'फोर्ट अगुआड़ा, कैंडोलिम और पास के कैलंगुट या अंजुना में से एक-दो स्थान चुनें। किले में प्रवेश, सड़क की स्थिति और समुद्र तट के चेतावनी संकेत जाँचें। चेतावनी होने पर समुद्र में न उतरें।',
        },
        {
          title: 'पणजी–ओल्ड गोवा या दक्षिण गोवा और वापसी',
          description:
            'वापसी के समय और हवाई अड्डे के अनुसार पणजी तथा ओल्ड गोवा की विरासत या कोलवा/पालोलेम जैसे दक्षिण गोवा के एक क्षेत्र को चुनें। दूर के दोनों क्षेत्रों को एक जल्दबाज़ दिन में न जोड़ें।',
        },
      ],
    },
  },
  Digha: {
    image:
      'https://commons.wikimedia.org/wiki/Special:FilePath/Digha_Sea_Beach.jpg',
    alt: 'Digha coastline and Bay of Bengal',
    caption: 'Digha coast, West Bengal',
    days: {
      en: [
        {
          title: 'Travel to Digha & settle in',
          description:
            'Travel from Kolkata by your selected mode, check in and enjoy a relaxed visit to the New Digha promenade. Follow local beach-safety instructions.',
        },
        {
          title: 'Explore the coast',
          description:
            'Explore Old Digha and choose one suitable nearby stop, such as the Digha Science Centre or Shankarpur. Check current opening and local access before setting out.',
        },
        {
          title: 'A slow seaside morning & return',
          description:
            'Enjoy breakfast and a short coastal walk, check out and keep a realistic road or rail transfer buffer for the return to Kolkata.',
        },
      ],
      bn: [
        {
          title: 'দিঘার পথে যাত্রা ও হোটেলে ওঠা',
          description:
            'নির্বাচিত যাতায়াতের মাধ্যমে কলকাতা থেকে দিঘা পৌঁছে হোটেলে উঠুন। বিকেলে নিউ দিঘার প্রমেনাডে সময় কাটান এবং স্থানীয় সমুদ্রসৈকত-নিরাপত্তা নির্দেশ মেনে চলুন।',
        },
        {
          title: 'সমুদ্রতট ও স্থানীয় দর্শন',
          description:
            'ওল্ড দিঘা ঘুরুন এবং সময় অনুযায়ী দিঘা সায়েন্স সেন্টার অথবা শঙ্করপুরের মতো একটি কাছের জায়গা বেছে নিন। যাওয়ার আগে বর্তমান সময়সূচি ও যাতায়াত যাচাই করুন।',
        },
        {
          title: 'সকালের সমুদ্রসৈকত ও ফেরা',
          description:
            'সকালের খাবার ও ছোট্ট সমুদ্রতট ভ্রমণের পর হোটেল ছেড়ে কলকাতায় ফেরার জন্য পর্যাপ্ত সময় হাতে রাখুন।',
        },
      ],
      hi: [
        {
          title: 'दीघा की यात्रा और होटल में ठहरना',
          description:
            'चुने हुए साधन से कोलकाता से दीघा पहुँचें, होटल में चेक-इन करें और शाम को न्यू दीघा promenade पर समय बिताएँ। स्थानीय समुद्र-तट सुरक्षा निर्देशों का पालन करें।',
        },
        {
          title: 'समुद्र तट और स्थानीय भ्रमण',
          description:
            'ओल्ड दीघा देखें और समय के अनुसार दीघा साइंस सेंटर या शंकरपुर में से एक स्थान चुनें। निकलने से पहले वर्तमान समय और पहुँच की पुष्टि करें।',
        },
        {
          title: 'सुबह की सैर और वापसी',
          description:
            'नाश्ते और छोटी तटीय सैर के बाद चेक-आउट करें और कोलकाता वापसी के लिए पर्याप्त यात्रा समय रखें।',
        },
      ],
    },
  },
  Puri: {
    image:
      'https://indiatourism.travel/wp-content/uploads/2025/02/puri-attractions.webp',
    alt: 'Puri coastline and Bay of Bengal',
    caption: 'Puri coast, Odisha',
    days: {
      en: [
        {
          title: 'Arrive in Puri & visit the temple area',
          description:
            'Arrive and check in. Plan a respectful visit to Shree Jagannath Temple only after confirming current visitor rules, security requirements and ritual timings with official sources.',
        },
        {
          title: 'Konark heritage & Chandrabhaga coast',
          description:
            'Keep a half-day or longer for the Konark Sun Temple and nearby Chandrabhaga coast. Confirm ASI entry information and local transport before departure.',
        },
        {
          title: 'Golden Beach & return journey',
          description:
            'Enjoy a relaxed morning around Golden Beach or local markets, then check out and allow enough time for your train, bus or road return.',
        },
      ],
      bn: [
        {
          title: 'পুরীতে পৌঁছে মন্দির দর্শনের পরিকল্পনা',
          description:
            'পুরী পৌঁছে হোটেলে উঠুন। শ্রীজগন্নাথ মন্দিরে যাওয়ার আগে বর্তমান দর্শনার্থী-নিয়ম, নিরাপত্তা ব্যবস্থা ও পূজার সময় সরকারি সূত্রে যাচাই করুন।',
        },
        {
          title: 'কোনার্কের ঐতিহ্য ও চন্দ্রভাগা',
          description:
            'কোনার্ক সূর্যমন্দির ও কাছের চন্দ্রভাগা উপকূলের জন্য অন্তত অর্ধেক দিন রাখুন। রওনা হওয়ার আগে ASI-র প্রবেশ-সংক্রান্ত তথ্য ও স্থানীয় যাতায়াত যাচাই করুন।',
        },
        {
          title: 'গোল্ডেন বিচ ও ফেরার যাত্রা',
          description:
            'সকালে গোল্ডেন বিচ বা স্থানীয় বাজারে সময় কাটিয়ে হোটেল ছাড়ুন। ট্রেন, বাস বা সড়কপথে ফেরার জন্য পর্যাপ্ত সময় রাখুন।',
        },
      ],
      hi: [
        {
          title: 'पुरी पहुँचें और मंदिर दर्शन की योजना',
          description:
            'पुरी पहुँचकर होटल में चेक-इन करें। श्री जगन्नाथ मंदिर जाने से पहले वर्तमान आगंतुक नियम, सुरक्षा आवश्यकताओं और पूजा समय की आधिकारिक पुष्टि करें।',
        },
        {
          title: 'कोणार्क धरोहर और चंद्रभागा तट',
          description:
            'कोणार्क सूर्य मंदिर और पास के चंद्रभागा तट के लिए कम से कम आधा दिन रखें। निकलने से पहले ASI प्रवेश जानकारी और स्थानीय परिवहन जाँचें।',
        },
        {
          title: 'गोल्डन बीच और वापसी',
          description:
            'सुबह गोल्डन बीच या स्थानीय बाजार में समय बिताएँ, फिर चेक-आउट करें और वापसी यात्रा के लिए पर्याप्त समय रखें।',
        },
      ],
    },
  },
  Kalimpong: {
    image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Deolo.jpg',
    alt: 'Eastern Himalayan mountain landscape near Kalimpong',
    caption: 'Kalimpong hills, West Bengal',
    days: {
      en: [
        {
          title: 'Arrive in Kalimpong & settle in',
          description:
            'Travel from Kolkata via your selected route, check in and keep the first evening light with a short walk around the town centre and local market.',
        },
        {
          title: 'Deolo Hill, nurseries & heritage',
          description:
            'Explore Deolo Hill and its viewpoints, then choose Pine View Nursery or the Kalimpong Science Centre according to opening status and available time. Keep the day relaxed and allow for hill-road transfers.',
        },
        {
          title: 'Durpin monastery & return',
          description:
            'Visit Durpin Dara and Zang Dhok Palri Phodang Monastery respectfully, subject to visitor access. Check out and keep a generous transfer buffer for the return journey.',
        },
      ],
      bn: [
        {
          title: 'কালিম্পং পৌঁছে হোটেলে ওঠা',
          description:
            'নির্বাচিত যাতায়াতের মাধ্যমে কলকাতা থেকে কালিম্পং পৌঁছে হোটেলে উঠুন। প্রথম সন্ধ্যায় শহরের কেন্দ্র ও স্থানীয় বাজারে হালকা ঘোরাঘুরি রাখুন।',
        },
        {
          title: 'ডেলো পাহাড়, নার্সারি ও ঐতিহ্য',
          description:
            'ডেলো পাহাড়ের ভিউপয়েন্ট ঘুরুন। সময় ও খোলার অবস্থার ভিত্তিতে পাইন ভিউ নার্সারি অথবা কালিম্পং সায়েন্স সেন্টারের মধ্যে একটি বেছে নিন। পাহাড়ি রাস্তায় যাতায়াতের জন্য পর্যাপ্ত সময় রাখুন।',
        },
        {
          title: 'দুরপিন মঠ দর্শন ও ফেরা',
          description:
            'দুরপিন দারা ও জাং ঢোক পালরি ফোদাং মঠে দর্শনার্থীদের প্রবেশের নিয়ম মেনে যান। হোটেল ছেড়ে কলকাতায় ফেরার জন্য পর্যাপ্ত সময় হাতে রাখুন।',
        },
      ],
      hi: [
        {
          title: 'कालिम्पोंग पहुँचें और ठहरें',
          description:
            'चुने हुए साधन से कोलकाता से कालिम्पोंग पहुँचें, होटल में चेक-इन करें और पहली शाम शहर के केंद्र तथा स्थानीय बाजार में हल्की सैर रखें।',
        },
        {
          title: 'देओलो पहाड़ी, नर्सरी और विरासत',
          description:
            'देओलो पहाड़ी के व्यू-पॉइंट देखें। समय और खुलने की स्थिति के अनुसार पाइन व्यू नर्सरी या कालिम्पोंग साइंस सेंटर में से एक चुनें। पहाड़ी सड़कों पर यात्रा के लिए पर्याप्त समय रखें।',
        },
        {
          title: 'दुरपिन मठ और वापसी',
          description:
            'दुरपिन दारा और ज़ांग धोख पलरी फोदांग मठ जाएँ, आगंतुक नियमों का पालन करें। होटल से चेक-आउट करके कोलकाता वापसी के लिए पर्याप्त समय रखें।',
        },
      ],
    },
  },
  Darjeeling: {
    image:
      'https://luxevista.in/wp-content/uploads/2025/02/Darjeeling-Himalayan-Railway-Darjeeling-1024x683.png',
    alt: 'Darjeeling Himalayan mountain landscape',
    caption: 'Darjeeling Himalayas, West Bengal',
    days: {
      en: [
        {
          title: 'Arrive & settle in',
          description:
            'Transfer from NJP or Siliguri to Darjeeling, check in and enjoy an easy walk around Chowrasta.',
        },
        {
          title: 'Tiger Hill & heritage sights',
          description:
            'Plan an early start for Tiger Hill, then visit Ghoom and Batasia Loop, subject to weather and local access.',
        },
        {
          title: 'Tea gardens & return',
          description:
            'Choose a suitable tea-estate visit, enjoy local food and allow a generous buffer for the downhill transfer.',
        },
      ],
      bn: [
        {
          title: 'পৌঁছন ও বিশ্রাম',
          description:
            'NJP বা শিলিগুড়ি থেকে দার্জিলিং পৌঁছে হোটেলে উঠুন এবং চৌরাস্তার আশপাশে হালকা ঘোরাঘুরি করুন।',
        },
        {
          title: 'টাইগার হিল ও ঐতিহ্য দর্শন',
          description:
            'আবহাওয়া ও স্থানীয় পরিস্থিতি অনুকূলে থাকলে ভোরে টাইগার হিল, ঘুম ও বাতাসিয়া লুপ ঘুরুন।',
        },
        {
          title: 'চা বাগান ও ফেরার যাত্রা',
          description:
            'উপযুক্ত চা-বাগান বেছে নিন, স্থানীয় খাবার উপভোগ করুন এবং পাহাড় থেকে নামার পথে পর্যাপ্ত সময় রাখুন।',
        },
      ],
      hi: [
        {
          title: 'पहुँचें और आराम करें',
          description:
            'NJP या सिलीगुड़ी से दार्जिलिंग पहुँचें, होटल में ठहरें और चौकबाजार के आसपास हल्की सैर करें।',
        },
        {
          title: 'टाइगर हिल और विरासत स्थल',
          description:
            'मौसम और स्थानीय स्थिति अनुकूल होने पर सुबह टाइगर हिल, घूम और बतासिया लूप जाएँ।',
        },
        {
          title: 'चाय बागान और वापसी',
          description:
            'उपयुक्त चाय बागान चुनें, स्थानीय भोजन का आनंद लें और पहाड़ से नीचे लौटने के लिए पर्याप्त समय रखें।',
        },
      ],
    },
  },
  Gangtok: {
    image: 'photo-1500530855697-b586d89ba3ee',
    alt: 'Himalayan mountain landscape around Sikkim',
    caption: 'Gangtok and the eastern Himalayas, Sikkim',
    days: {
      en: [
        {
          title: 'Reach Gangtok & take it easy',
          description:
            'Travel via the selected rail or air gateway and continue by road to Gangtok. Check in, hydrate and keep the first evening relaxed to adjust to the altitude.',
        },
        {
          title: 'Explore Gangtok town',
          description:
            'Visit MG Marg and choose a town attraction such as Enchey Monastery or the Namgyal Institute of Tibetology. Check visitor access and opening information before leaving.',
        },
        {
          title: 'Optional high-altitude excursion & onward travel',
          description:
            'Consider Tsomgo Lake only if permits, weather, road status and traveller health allow. Keep a flexible alternative in town and confirm the return transfer.',
        },
      ],
      bn: [
        {
          title: 'গ্যাংটকে পৌঁছে বিশ্রাম',
          description:
            'নির্বাচিত রেল বা বিমান-গেটওয়ে থেকে সড়কপথে গ্যাংটক পৌঁছন। হোটেলে উঠে পর্যাপ্ত জল পান করুন এবং উচ্চতার সঙ্গে মানিয়ে নিতে প্রথম সন্ধ্যাটি হালকা রাখুন।',
        },
        {
          title: 'গ্যাংটক শহর ভ্রমণ',
          description:
            'এমজি মার্গ ঘুরুন এবং এনচে মঠ অথবা নামগিয়াল ইনস্টিটিউট অফ টিবেটোলজির মতো একটি স্থান বেছে নিন। যাওয়ার আগে দর্শনার্থী প্রবেশ ও খোলার তথ্য যাচাই করুন।',
        },
        {
          title: 'ঐচ্ছিক উচ্চ পার্বত্য ভ্রমণ ও পরবর্তী যাত্রা',
          description:
            'পারমিট, আবহাওয়া, রাস্তার অবস্থা ও ভ্রমণকারীর স্বাস্থ্যের অনুমতি থাকলেই ছাঙ্গু হ্রদের পরিকল্পনা করুন। শহরে বিকল্প রাখুন এবং ফেরার গাড়ি নিশ্চিত করুন।',
        },
      ],
      hi: [
        {
          title: 'गंगटोक पहुँचें और आराम करें',
          description:
            'चुने हुए रेल या हवाई प्रवेश-बिंदु से सड़क मार्ग द्वारा गंगटोक पहुँचें। होटल में ठहरें, पर्याप्त पानी पिएँ और ऊँचाई के अनुकूल होने के लिए पहली शाम हल्की रखें।',
        },
        {
          title: 'गंगटोक शहर देखें',
          description:
            'एमजी मार्ग घूमें और एन्चे मठ या नामग्याल इंस्टीट्यूट ऑफ तिब्बेटोलॉजी में से एक स्थान चुनें। जाने से पहले प्रवेश और खुलने की जानकारी जाँचें।',
        },
        {
          title: 'वैकल्पिक ऊँचाई वाला भ्रमण और आगे की यात्रा',
          description:
            'परमिट, मौसम, सड़क और यात्रियों का स्वास्थ्य अनुकूल हो तभी त्सोमगो झील जाएँ। शहर में वैकल्पिक योजना रखें और वापसी वाहन की पुष्टि करें।',
        },
      ],
    },
  },
  Sundarbans: {
    image:
      'https://www.holidify.com/images/cmsuploads/compressed/Beauty_of_sundarban_04_20220509173753.jpg',
    alt: 'Mangrove forest and tidal waterway',
    caption: 'Indian Sundarbans mangrove landscape, West Bengal',
    days: {
      en: [
        {
          title: 'Travel to the gateway & board the boat',
          description:
            'Reach the confirmed embarkation point, meet the registered operator and check in to the authorised vessel or island stay. Keep the day flexible for road, jetty and tide conditions.',
        },
        {
          title: 'Guided mangrove waterways',
          description:
            'Follow the operator’s permitted boat route with an authorised guide. Use designated watchtowers or interpretation stops only when included and open; wildlife sightings cannot be promised.',
        },
        {
          title: 'Return with a tide and transfer buffer',
          description:
            'Complete the permitted morning activity if conditions allow, then return to the jetty and onward transport. Avoid tight same-day train or flight connections.',
        },
      ],
      bn: [
        {
          title: 'প্রবেশপথে পৌঁছে নৌযাত্রা',
          description:
            'নিশ্চিত বোর্ডিং পয়েন্টে পৌঁছে নিবন্ধিত অপারেটরের সঙ্গে দেখা করুন এবং অনুমোদিত নৌযান বা দ্বীপের আবাসনে উঠুন। সড়ক, জেটি ও জোয়ারের পরিস্থিতির জন্য সময় নমনীয় রাখুন।',
        },
        {
          title: 'গাইডসহ ম্যানগ্রোভের জলপথ',
          description:
            'অনুমোদিত গাইডের সঙ্গে অপারেটরের নির্ধারিত নৌপথ অনুসরণ করুন। অন্তর্ভুক্ত ও খোলা থাকলেই নির্দিষ্ট ওয়াচটাওয়ার বা ব্যাখ্যাকেন্দ্রে যান; বন্যপ্রাণী দেখার নিশ্চয়তা নেই।',
        },
        {
          title: 'জোয়ার ও ফেরার সময় হাতে রেখে প্রত্যাবর্তন',
          description:
            'পরিস্থিতি অনুকূলে থাকলে অনুমোদিত সকালের কার্যক্রম শেষ করে জেটি ও পরবর্তী যাতায়াতে ফিরুন। একই দিনে ট্রেন বা বিমানের সঙ্গে খুব কম সময়ের ব্যবধান রাখবেন না।',
        },
      ],
      hi: [
        {
          title: 'प्रवेश-स्थल पहुँचें और नाव पर सवार हों',
          description:
            'पुष्ट बोर्डिंग स्थान पर पहुँचें, पंजीकृत संचालक से मिलें और अधिकृत नाव या द्वीप-आवास में ठहरें। सड़क, जेटी और ज्वार की स्थिति के लिए समय लचीला रखें।',
        },
        {
          title: 'गाइड के साथ मैंग्रोव जलमार्ग',
          description:
            'अधिकृत गाइड के साथ संचालक के अनुमत नाव मार्ग का पालन करें। निर्धारित वॉचटावर या व्याख्या केंद्र तभी जाएँ जब वे शामिल और खुले हों; वन्यजीव दिखने की गारंटी नहीं है।',
        },
        {
          title: 'ज्वार और वापसी के लिए पर्याप्त समय',
          description:
            'स्थिति अनुकूल हो तो अनुमत सुबह की गतिविधि पूरी करके जेटी और आगे के परिवहन पर लौटें। उसी दिन ट्रेन या उड़ान से बहुत तंग कनेक्शन न रखें।',
        },
      ],
    },
  },
  Kashmir: {
    image:
      'https://upload.wikimedia.org/wikipedia/commons/thumb/3/31/Houseboat-_Dal_Lake%2C_srinagar_Kashmir.JPG/1280px-Houseboat-_Dal_Lake%2C_srinagar_Kashmir.JPG',
    alt: 'Kashmir valley and mountain lake landscape',
    caption: 'Kashmir Valley, Jammu and Kashmir',
    days: {
      en: [
        {
          title: 'Arrive in Srinagar & settle in',
          description:
            'Arrive through the confirmed gateway, transfer to Srinagar and check in. Keep the first evening for a gentle Dal Lake or boulevard-side walk, subject to local conditions.',
        },
        {
          title: 'Srinagar heritage & gardens',
          description:
            'Choose a manageable combination of the Mughal gardens, old-city heritage or a locally operated Dal Lake experience. Check current access, weather and transport arrangements.',
        },
        {
          title: 'Optional valley excursion & return planning',
          description:
            'Choose either a day excursion toward Gulmarg or Pahalgam only after checking road status and local advisories. These are separate routes; avoid trying to cover both in one day.',
        },
      ],
      bn: [
        {
          title: 'শ্রীনগরে পৌঁছে হোটেলে ওঠা',
          description:
            'নিশ্চিত প্রবেশপথ দিয়ে পৌঁছে শ্রীনগরে যান এবং হোটেলে উঠুন। স্থানীয় পরিস্থিতি অনুকূলে থাকলে প্রথম সন্ধ্যায় ডাল লেক বা বুলেভার্ডের পাশে হালকা হাঁটুন।',
        },
        {
          title: 'শ্রীনগরের ঐতিহ্য ও বাগান',
          description:
            'মুঘল উদ্যান, পুরনো শহরের ঐতিহ্য অথবা স্থানীয় পরিচালিত ডাল লেকের অভিজ্ঞতার মধ্যে সময় অনুযায়ী কয়েকটি বেছে নিন। বর্তমান প্রবেশ, আবহাওয়া ও যাতায়াত যাচাই করুন।',
        },
        {
          title: 'ঐচ্ছিক উপত্যকা ভ্রমণ ও ফেরার পরিকল্পনা',
          description:
            'রাস্তার অবস্থা ও স্থানীয় নির্দেশিকা যাচাই করেই গুলমার্গ অথবা পহেলগামের মধ্যে একটি দিনের ভ্রমণ বেছে নিন। এগুলি আলাদা রুট—এক দিনে দুটিই ঘোরার চেষ্টা করবেন না।',
        },
      ],
      hi: [
        {
          title: 'श्रीनगर पहुँचें और होटल में ठहरें',
          description:
            'पुष्ट प्रवेश-द्वार से पहुँचकर श्रीनगर जाएँ और होटल में चेक-इन करें। स्थानीय स्थिति अनुकूल हो तो पहली शाम डल झील या बुलेवार्ड के पास हल्की सैर करें।',
        },
        {
          title: 'श्रीनगर की विरासत और बाग़',
          description:
            'मुगल बाग़, पुराने शहर की विरासत या स्थानीय संचालित डल झील अनुभव में से समय के अनुसार चुनें। वर्तमान प्रवेश, मौसम और परिवहन की पुष्टि करें।',
        },
        {
          title: 'वैकल्पिक घाटी भ्रमण और वापसी योजना',
          description:
            'सड़क की स्थिति और स्थानीय सलाह जाँचकर गुलमर्ग या पहलगाम में से एक दिन का भ्रमण चुनें। ये अलग-अलग मार्ग हैं; एक दिन में दोनों को शामिल न करें।',
        },
      ],
    },
  },
  Andaman: {
    image:
      'https://commons.wikimedia.org/wiki/Special:FilePath/Radhanagar_Beach_in_the_Andaman_Islands.jpg',
    alt: 'Radhanagar Beach in the Andaman Islands',
    caption: 'Andaman Islands, Bay of Bengal',
    days: {
      en: [
        {
          title: 'Fly to Sri Vijaya Puram (Port Blair)',
          description:
            'Fly from the selected origin and allow time for airport transfer and check-in. Visit Cellular Jail only after checking current visiting hours and entry arrangements.',
        },
        {
          title: 'Ferry to Swaraj Dweep',
          description:
            'Take a pre-confirmed inter-island ferry and keep a generous jetty buffer. Choose a beach visit or permitted water activity only after checking sea conditions and operator credentials.',
        },
        {
          title: 'Return transfer or optional Shaheed Dweep',
          description:
            'Depending on the confirmed ferry schedule, either explore an approved local stop or return toward Sri Vijaya Puram. Do not plan a same-day flight with a tight ferry connection.',
        },
      ],
      bn: [
        {
          title: 'বিমানে শ্রী বিজয়পুরম (পোর্ট ব্লেয়ার) পৌঁছন',
          description:
            'নির্বাচিত শহর থেকে বিমানে পৌঁছে বিমানবন্দর থেকে হোটেলে যাওয়ার জন্য পর্যাপ্ত সময় রাখুন। বর্তমান দর্শনসময় ও প্রবেশব্যবস্থা যাচাই করেই সেলুলার জেল ঘুরুন।',
        },
        {
          title: 'ফেরিতে স্বরাজ দ্বীপ যাত্রা',
          description:
            'আগে থেকে নিশ্চিত আন্তঃদ্বীপ ফেরিতে উঠুন এবং জেটিতে পর্যাপ্ত সময় হাতে রাখুন। সমুদ্রের অবস্থা ও অপারেটরের যোগ্যতা যাচাই করে সৈকত বা অনুমোদিত জলক্রীড়া বেছে নিন।',
        },
        {
          title: 'ফেরার যাত্রা অথবা ঐচ্ছিক শহীদ দ্বীপ',
          description:
            'নিশ্চিত ফেরির সময় অনুযায়ী অনুমোদিত স্থানীয় দর্শন করুন অথবা শ্রী বিজয়পুরমে ফিরুন। একই দিনে ফেরি থেকে বিমানে ওঠার জন্য খুব কম সময় রাখবেন না।',
        },
      ],
      hi: [
        {
          title: 'उड़ान से श्री विजयपुरम (पोर्ट ब्लेयर) पहुँचें',
          description:
            'चुने हुए शहर से उड़ान लेकर पहुँचें और हवाई अड्डे से होटल तक पर्याप्त समय रखें। वर्तमान समय और प्रवेश व्यवस्था जाँचकर ही सेल्युलर जेल जाएँ।',
        },
        {
          title: 'फेरी से स्वराज द्वीप जाएँ',
          description:
            'पहले से पुष्ट अंतर-द्वीपीय फेरी लें और जेटी पर पर्याप्त समय रखें। समुद्र की स्थिति और संचालक की विश्वसनीयता जाँचकर समुद्र तट या अनुमत जल गतिविधि चुनें।',
        },
        {
          title: 'वापसी या वैकल्पिक शहीद द्वीप',
          description:
            'पुष्ट फेरी समय के अनुसार अनुमत स्थानीय भ्रमण करें या श्री विजयपुरम लौटें। उसी दिन फेरी और उड़ान के बीच बहुत कम समय न रखें।',
        },
      ],
    },
  },
  Shillong: {
    image:
      'https://s7ap1.scene7.com/is/image/incredibleindia/umium-lake-shillong-tri-hero?qlt=82&ts=1727165717882&wid=800',
    alt: 'Shillong green hill scenery',
    caption: 'Shillong, Meghalaya',
    days: {
      en: [
        {
          title: 'Arrive in Shillong',
          description:
            'Check in and keep the first evening light around Police Bazaar. Confirm road conditions and arrival timings.',
        },
        {
          title: 'Explore Shillong city',
          description:
            'Choose Ward’s Lake and Don Bosco Museum subject to current opening and access. Add Shillong Peak only if weather permits.',
        },
        {
          title: 'Optional Sohra excursion or return',
          description:
            'Treat Sohra/Cherrapunji as a separate full-day road excursion. Check rainfall, road conditions and daylight before departure.',
        },
      ],
      bn: [
        {
          title: 'শিলং পৌঁছে হোটেলে ওঠা',
          description:
            'শিলং পৌঁছে হোটেলে উঠুন। প্রথম সন্ধ্যায় পুলিশ বাজারের আশেপাশে হালকা সময় কাটান এবং রাস্তার অবস্থা যাচাই করুন।',
        },
        {
          title: 'শিলং শহর ভ্রমণ',
          description:
            'ওয়ার্ডস লেক ও ডন বস্কো মিউজিয়ামের মতো জায়গা বেছে নিন; খোলার সময় যাচাই করুন। আবহাওয়া অনুকূলে থাকলেই শিলং পিক যোগ করুন।',
        },
        {
          title: 'ঐচ্ছিক সোরা ভ্রমণ অথবা ফেরা',
          description:
            'সোরা/চেরাপুঞ্জিকে আলাদা পূর্ণ দিনের সড়কভ্রমণ ধরুন। বৃষ্টি, রাস্তার অবস্থা ও দিনের আলো যাচাই করুন।',
        },
      ],
      hi: [
        {
          title: 'शिलांग पहुँचें और होटल में ठहरें',
          description:
            'शिलांग पहुँचकर होटल में ठहरें। पहली शाम पुलिस बाजार के आसपास हल्की सैर रखें और सड़क की स्थिति जाँचें।',
        },
        {
          title: 'शिलांग शहर घूमें',
          description:
            'वार्ड्स लेक और डॉन बॉस्को संग्रहालय देखें; खुलने का समय जाँचें। मौसम अनुकूल हो तभी शिलांग पीक जाएँ।',
        },
        {
          title: 'वैकल्पिक सोहरा भ्रमण या वापसी',
          description:
            'सोहरा/चेरापूंजी को अलग पूरे दिन की सड़क यात्रा मानें। बारिश, सड़क और दिन के उजाले की स्थिति जाँचें।',
        },
      ],
    },
  },
  Varanasi: {
    image:
      'https://cdn.audleytravel.com/1050/750/79/209236-the-ghats-varanasi.jpg',
    alt: 'Varanasi ghats',
    caption: 'Varanasi, Uttar Pradesh',
    days: {
      en: [
        {
          title: 'Arrive in Varanasi',
          description:
            'Check in and keep the first evening flexible for a ghat visit, respecting local access and crowd guidance.',
        },
        {
          title: 'Kashi Vishwanath and the ghats',
          description:
            'Visit Kashi Vishwanath only after checking official entry, security and darshan rules. Explore nearby ghats on foot with crowd buffers.',
        },
        {
          title: 'Sarnath or return',
          description:
            'Choose Sarnath as a separate half-day excursion if time permits, or keep a relaxed morning before the return transfer.',
        },
      ],
      bn: [
        {
          title: 'বারাণসী পৌঁছে বিশ্রাম',
          description:
            'হোটেলে উঠুন এবং স্থানীয় নির্দেশ মেনে গঙ্গার ঘাটের পরিবেশ বুঝে নিন।',
        },
        {
          title: 'কাশী বিশ্বনাথ ও ঘাট',
          description:
            'সরকারি প্রবেশ, নিরাপত্তা ও দর্শনের নিয়ম যাচাই করে কাশী বিশ্বনাথ মন্দিরে যান। ভিড়ের জন্য অতিরিক্ত সময় রাখুন।',
        },
        {
          title: 'সারনাথ অথবা ফেরা',
          description:
            'সময় থাকলে সারনাথের জন্য আলাদা অর্ধদিবস রাখুন, অথবা ফেরার আগে স্বচ্ছন্দ সকাল কাটান।',
        },
      ],
      hi: [
        {
          title: 'वाराणसी पहुँचें और विश्राम करें',
          description:
            'होटल में ठहरें और स्थानीय निर्देशों का पालन करते हुए गंगा घाट क्षेत्र को समझें।',
        },
        {
          title: 'काशी विश्वनाथ और घाट',
          description:
            'आधिकारिक प्रवेश, सुरक्षा और दर्शन नियम जाँचकर मंदिर जाएँ। भीड़ के लिए अतिरिक्त समय रखें।',
        },
        {
          title: 'सारनाथ या वापसी',
          description:
            'समय हो तो सारनाथ के लिए अलग आधा दिन रखें, अन्यथा वापसी से पहले आराम करें।',
        },
      ],
    },
  },
  Shimla: {
    image:
      'https://cdn.kimkim.com/files/a/images/6ea2f6e9d12cc55eba916ead3bb19ad2b6cf771d/big-0200652ce3cdf11819464f9cfd7aefc4.jpg',
    alt: 'Shimla hill town',
    caption: 'Shimla, Himachal Pradesh',
    days: {
      en: [
        {
          title: 'Arrive in Shimla',
          description:
            'Check in and allow time to adjust to hill roads. Keep the evening free around the Ridge if access and weather permit.',
        },
        {
          title: 'The Ridge and heritage quarter',
          description:
            'Explore the Ridge, Mall Road and nearby heritage sights on foot. Check vehicle restrictions and opening hours.',
        },
        {
          title: 'Railway experience or return',
          description:
            'Consider the Kalka–Shimla railway only with confirmed tickets and schedules, or keep a relaxed morning before departure.',
        },
      ],
      bn: [
        {
          title: 'শিমলা পৌঁছে হোটেলে ওঠা',
          description:
            'শিমলা পৌঁছে হোটেলে উঠুন এবং পাহাড়ি রাস্তার সঙ্গে মানিয়ে নেওয়ার সময় রাখুন।',
        },
        {
          title: 'রিজ ও ঐতিহ্যবাহী এলাকা',
          description:
            'রিজ, মল রোড ও কাছের ঐতিহ্যবাহী স্থানগুলি পায়ে হেঁটে দেখুন। গাড়ি চলাচলের বিধি যাচাই করুন।',
        },
        {
          title: 'টয় ট্রেন অথবা ফেরা',
          description: 'নিশ্চিত টিকিট ও সময়সূচি থাকলেই কালকা-শিমলা রেলভ্রমণ রাখুন।',
        },
      ],
      hi: [
        {
          title: 'शिमला पहुँचें और होटल में ठहरें',
          description:
            'शिमला पहुँचकर होटल में ठहरें और पहाड़ी सड़कों के अनुकूल होने का समय रखें।',
        },
        {
          title: 'रिज और विरासत क्षेत्र',
          description:
            'रिज, मॉल रोड और पास के विरासत स्थलों को पैदल देखें। वाहन प्रतिबंध जाँचें।',
        },
        {
          title: 'टॉय ट्रेन या वापसी',
          description: 'कालका–शिमला रेल यात्रा तभी रखें जब टिकट और समय की पुष्टि हो।',
        },
      ],
    },
  },
  Manali: {
    image:
      'https://instahimachal.com/wp-content/uploads/2022/05/view-of-the-seven-sisters-Peak-Mountains-Solang-Valley-Manali-2048x1152.jpeg',
    alt: 'Manali mountain valley',
    caption: 'Manali, Himachal Pradesh',
    days: {
      en: [
        {
          title: 'Arrive in Manali',
          description:
            'Check in and keep the first day light. Explore nearby markets only if arrival time and conditions allow.',
        },
        {
          title: 'Manali local heritage',
          description:
            'Visit Hadimba Devi Temple, Old Manali and Vashisht in a sensible sequence. Check access and weather.',
        },
        {
          title: 'Solang excursion or return',
          description:
            'Choose Solang Valley only after checking road status, weather and authorised activity operators. Snow is not guaranteed.',
        },
      ],
      bn: [
        {
          title: 'মানালি পৌঁছে বিশ্রাম',
          description: 'মানালি পৌঁছে হোটেলে উঠুন এবং প্রথম দিন হালকা রাখুন।',
        },
        {
          title: 'মানালির স্থানীয় ঐতিহ্য',
          description:
            'হাদিম্বা দেবী মন্দির, ওল্ড মানালি ও বশিষ্ঠ যুক্তিসঙ্গত ক্রমে ঘুরুন। প্রবেশ ও আবহাওয়া যাচাই করুন।',
        },
        {
          title: 'সোলাং ভ্রমণ অথবা ফেরা',
          description:
            'রাস্তার অবস্থা, আবহাওয়া ও অনুমোদিত অপারেটর যাচাই করেই সোলাং উপত্যকা বেছে নিন। বরফ নিশ্চিত নয়।',
        },
      ],
      hi: [
        {
          title: 'मनाली पहुँचें और विश्राम करें',
          description: 'मनाली पहुँचकर होटल में ठहरें और पहला दिन हल्का रखें।',
        },
        {
          title: 'मनाली की स्थानीय विरासत',
          description:
            'हिडिम्बा देवी मंदिर, ओल्ड मनाली और वशिष्ठ को उचित क्रम में देखें। पहुँच और मौसम जाँचें।',
        },
        {
          title: 'सोलंग भ्रमण या वापसी',
          description:
            'सड़क, मौसम और अधिकृत संचालकों की पुष्टि के बाद ही सोलंग घाटी जाएँ। बर्फ की गारंटी नहीं है।',
        },
      ],
    },
  },
}

function App() {
  const [research, setResearch] = useState<DestinationResearch | null>(null)
  const [researchStatus, setResearchStatus] = useState<
    'idle' | 'loading' | 'ready' | 'missing' | 'error'
  >('idle')
  const [travelGuide, setTravelGuide] = useState<TravelGuideResult | null>(null)
  const [guideStatus, setGuideStatus] = useState<
    'idle' | 'loading' | 'ready' | 'missing' | 'error'
  >('idle')
  const [weather, setWeather] = useState<{
    place: string
    daily: {
      time: string[]
      temperature_2m_max: number[]
      temperature_2m_min: number[]
      precipitation_probability_max?: number[]
      weather_code?: number[]
    }
  } | null>(null)
  const [weatherStatus, setWeatherStatus] = useState<
    'idle' | 'loading' | 'ready' | 'missing' | 'error'
  >('idle')
  const [coordinates, setCoordinates] = useState<{
    lat: number
    lon: number
    name: string
    country?: string
  } | null>(null)
  const [, setGeoStatus] = useState<'idle' | 'loading' | 'ready' | 'error'>(
    'idle',
  )
  const [lang, setLang] = useState<Lang>('en')
  const [trip, setTrip] = useState<Trip>({
    origin: 'Kolkata',
    travelMode: 'public-to-hub',
    destination: 'Darjeeling',
    startDate: '',
    days: 5,
    travellers: 2,
    adults: 2,
    children: 0,
    youngChildren: 0,
    seniors: 0,
    vehicle: 'innova',
    hotelCategory: 'standard',
    season: 'normal',
    budget: 30000,
    style: 'Balanced',
  })
  const [selectedAgencyId, setSelectedAgencyId] = useState('')
  const [showPlan, setShowPlan] = useState(false)
  const [chatPrompt, setChatPrompt] = useState('')
  const [chatPromptRevision, setChatPromptRevision] = useState(0)
  const [mobileMenu, setMobileMenu] = useState(false)
  const t = copy[lang]
  const ct = costCopy[lang]

  const requestAiPlan = () => {
    const prompt =
      lang === 'bn'
        ? `${trip.days} দিনের ${trip.origin} থেকে ${trip.destination} ভ্রমণের একটি সম্পূর্ণ পরিকল্পনা তৈরি করুন। যাত্রী ${trip.travellers} জন: প্রাপ্তবয়স্ক ${trip.adults}, শিশু ${trip.children}, প্রবীণ ${trip.seniors}। যাত্রার তারিখ: ${trip.startDate || 'তারিখ নমনীয়'}। যাতায়াত: ${trip.travelMode === 'car-from-origin' ? 'শুরু থেকে সম্পূর্ণ পথে ভাড়া করা গাড়ি' : 'ট্রেন/বাস/বিমানে হাব পর্যন্ত, তারপর স্থানীয় গাড়ি'}। গাড়ি: ${trip.vehicle}; হোটেল: ${trip.hotelCategory}; মরশুম: ${trip.season}; মোট বাজেট: ₹${trip.budget}; ভ্রমণের ধরন: ${trip.style}। বাস্তবসম্মত দিনভিত্তিক ভ্রমণসূচি, যাতায়াত, বিশ্রামের সময়, সম্ভাব্য খরচের দুটি বিকল্প এবং যাচাই করতে হবে এমন বিষয়গুলি দিন। বর্তমান ভাড়া, খোলার সময়, অনুমতি বা লাইভ availability অনুমান করে লিখবেন না। অনিশ্চিত তথ্য স্পষ্টভাবে চিহ্নিত করুন এবং নির্ভরযোগ্য তথ্যসূত্র দিন।`
        : lang === 'hi'
          ? `${trip.origin} से ${trip.destination} तक ${trip.days} दिनों की पूरी यात्रा योजना बनाएं। यात्री ${trip.travellers}: वयस्क ${trip.adults}, बच्चे ${trip.children}, वरिष्ठ ${trip.seniors}। प्रस्थान तिथि: ${trip.startDate || 'लचीली'}। यात्रा साधन: ${trip.travelMode === 'car-from-origin' ? 'पूरे मार्ग के लिए किराये की कार' : 'ट्रेन/बस/फ्लाइट से हब तक, फिर स्थानीय वाहन'}। वाहन: ${trip.vehicle}; होटल: ${trip.hotelCategory}; मौसम: ${trip.season}; कुल बजट: ₹${trip.budget}; यात्रा शैली: ${trip.style}। वास्तविक दिनवार कार्यक्रम, ट्रांसफर, विश्राम, दो बजट विकल्प और सत्यापन योग्य बातों को शामिल करें। वर्तमान किराया, खुलने का समय, परमिट या लाइव उपलब्धता का अनुमान न लगाएं। अपुष्ट जानकारी को स्पष्ट रूप से चिह्नित करें और विश्वसनीय स्रोत दें।`
          : `Create a complete ${trip.days}-day trip plan from ${trip.origin} to ${trip.destination} for ${trip.travellers} travellers (adults: ${trip.adults}, children: ${trip.children}, seniors: ${trip.seniors}). Departure: ${trip.startDate || 'flexible dates'}. Travel mode: ${trip.travelMode === 'car-from-origin' ? 'private car for the full route' : 'public transport to a hub, then local vehicle'}. Vehicle: ${trip.vehicle}; hotel: ${trip.hotelCategory}; season: ${trip.season}; total budget: ₹${trip.budget}; travel style: ${trip.style}. Provide a realistic day-wise itinerary, transfer and rest buffers, two budget scenarios, and a checklist of items to verify. Never invent current fares, opening hours, permits or live availability. Clearly label unverified information and include reliable source links.`
    setShowPlan(false)
    setChatPrompt(prompt)
    setChatPromptRevision((current) => current + 1)
    document
      .getElementById('travel-chat')
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  // Free, keyless destination research from Wikipedia's public REST summary API.
  // This provides sourced background, not live fares, inventory or booking availability.
  useEffect(() => {
    const destination = canonicalDestinationName(trip.destination)
    if (!destination) {
      setResearch(null)
      setResearchStatus('idle')
      return
    }
    const controller = new AbortController()
    setResearch(null)
    setResearchStatus('loading')
    fetch(
      `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(destination.replace(/ /g, '_'))}`,
      { signal: controller.signal },
    )
      .then(async (response) => {
        if (!response.ok) throw new Error('Destination page not found')
        return response.json()
      })
      .then((data) => {
        if (data?.extract && data?.content_urls?.desktop?.page) {
          setResearch({
            title: data.title || destination,
            extract: data.extract,
            url: data.content_urls.desktop.page,
            description: data.description,
          })
          setResearchStatus('ready')
        } else {
          setResearchStatus('missing')
        }
      })
      .catch((error) => {
        if (error.name !== 'AbortError') setResearchStatus('error')
      })
    const guideUrl = `https://en.wikivoyage.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(destination + ' travel attractions food culture')}&gsrlimit=1&prop=extracts&exintro=1&explaintext=1&format=json&origin=*`
    fetch(guideUrl, { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error('Travel guide unavailable')
        return response.json()
      })
      .then((data) => {
        const page = data?.query?.pages
          ? (Object.values(data.query.pages)[0] as any)
          : null
        if (page?.extract) {
          setTravelGuide({
            title: page.title,
            extract: page.extract,
            url: `https://en.wikivoyage.org/wiki/${encodeURIComponent(String(page.title).replace(/ /g, '_'))}`,
          })
          setGuideStatus('ready')
        } else setGuideStatus('missing')
      })
      .catch((error) => {
        if (error.name !== 'AbortError') setGuideStatus('error')
      })
    return () => controller.abort()
  }, [trip.destination])
  useEffect(() => {
    const destination = canonicalDestinationName(trip.destination)
    if (!destination) {
      setCoordinates(null)
      setWeather(null)
      setGeoStatus('idle')
      setWeatherStatus('idle')
      return
    }
    const controller = new AbortController()
    setCoordinates(null)
    setWeather(null)
    setGeoStatus('loading')
    setWeatherStatus('loading')
    fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(destination)}&count=1&language=en&format=json`,
      { signal: controller.signal },
    )
      .then(async (response) => {
        if (!response.ok) throw new Error('Location not found')
        return response.json()
      })
      .then(async (data) => {
        const place = data?.results?.[0]
        if (!place) throw new Error('No matching coordinates')
        const point = {
          lat: place.latitude,
          lon: place.longitude,
          name: place.name,
          country: place.country,
        }
        setCoordinates(point)
        setGeoStatus('ready')
        const forecastUrl = `https://api.open-meteo.com/v1/forecast?latitude=${point.lat}&longitude=${point.lon}&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max,weather_code&timezone=auto&forecast_days=7`
        const response = await fetch(forecastUrl, { signal: controller.signal })
        if (!response.ok) throw new Error('Weather unavailable')
        const forecast = await response.json()
        if (forecast?.daily?.time) {
          setWeather({ place: point.name, daily: forecast.daily })
          setWeatherStatus('ready')
        } else setWeatherStatus('missing')
      })
      .catch((error) => {
        if (error.name !== 'AbortError') {
          setGeoStatus('error')
          setWeatherStatus('error')
        }
      })
    return () => controller.abort()
  }, [trip.destination])

  const currency = useMemo(
    () =>
      new Intl.NumberFormat(
        lang === 'en' ? 'en-IN' : lang === 'bn' ? 'bn-IN' : 'hi-IN',
        { style: 'currency', currency: 'INR', maximumFractionDigits: 0 },
      ),
    [lang],
  )
  const update = (key: keyof Trip, value: string | number) =>
    setTrip((current) => {
      const next = { ...current, [key]: value }
      if (key === 'destination' && value === 'Goa') {
        next.travelMode = 'public-to-hub'
      }
      if (key === 'adults' || key === 'children' || key === 'seniors') {
        const otherTravellers =
          (key === 'adults' ? 0 : Number(next.adults)) +
          (key === 'children' ? 0 : Number(next.children)) +
          (key === 'seniors' ? 0 : Number(next.seniors))
        const selectedCount = Math.min(
          20 - otherTravellers,
          Math.max(0, Number(value)),
        )
        if (key === 'adults') next.adults = selectedCount
        if (key === 'children') next.children = selectedCount
        if (key === 'seniors') next.seniors = selectedCount
        next.travellers =
          Number(next.adults) + Number(next.children) + Number(next.seniors)
        next.youngChildren = Math.min(
          Number(next.children),
          Number(next.youngChildren),
        )
      }
      return next
    })
  const costResult = useMemo(
    () =>
      calculateTripCost(
        {
          origin: trip.origin,
          destination: trip.destination,
          days: trip.days,
          travelMode: trip.travelMode,
          adults: trip.adults,
          children: trip.children,
          youngChildren: trip.youngChildren,
          seniors: trip.seniors,
          vehicle: trip.vehicle,
          hotelCategory: trip.hotelCategory,
          season: trip.season,
          budget: trip.budget,
        },
        selectedAgencyId || undefined,
      ),
    [
      selectedAgencyId,
      trip.origin,
      trip.destination,
      trip.travelMode,
      trip.days,
      trip.adults,
      trip.children,
      trip.youngChildren,
      trip.seniors,
      trip.vehicle,
      trip.hotelCategory,
      trip.season,
      trip.budget,
    ],
  )

  const costEstimate =
    costResult && !('error' in costResult) ? (costResult as CostEstimate) : null
  const costError = costResult && 'error' in costResult ? costResult : null
  const destinationAgencies = getAgenciesServingDestination(trip.destination)
  const canonicalDestination = canonicalDestinationName(trip.destination)
  const destinationPlace = places.find(
    (place) =>
      canonicalDestinationName(place.name) === canonicalDestination ||
      (canonicalDestination === 'Andaman' && place.name === 'Andaman Islands'),
  )
  const samplePlan = destinationSamplePlans[canonicalDestination] || {
    image:
      destinationPlace?.image ||
      'https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=1100&q=85',
    alt: destinationPlace
      ? `${destinationPlace.name} destination photograph`
      : 'Travel landscape',
    caption: destinationPlace
      ? `${destinationPlace.name}, ${destinationPlace.country}`
      : 'Destination landscape',
    days: {
      en: [
        { title: t.day1, description: t.day1text },
        { title: t.day2, description: t.day2text },
        { title: t.day3, description: t.day3text },
      ],
      bn: [
        { title: t.day1, description: t.day1text },
        { title: t.day2, description: t.day2text },
        { title: t.day3, description: t.day3text },
      ],
      hi: [
        { title: t.day1, description: t.day1text },
        { title: t.day2, description: t.day2text },
        { title: t.day3, description: t.day3text },
      ],
    },
  }
  const sampleDays = samplePlan.days[lang]

  // Planning envelope only: these are adjustable budget ceilings, not market quotes.
  const budgetRows = [
    {
      label: t.transport,
      amount: Math.round(trip.budget * 0.3),
      icon: TrainFront,
    },
    { label: t.stay, amount: Math.round(trip.budget * 0.32), icon: Hotel },
    { label: t.food, amount: Math.round(trip.budget * 0.15), icon: Wallet },
    {
      label: t.activities,
      amount: Math.round(trip.budget * 0.13),
      icon: Compass,
    },
    {
      label: t.buffer,
      amount: trip.budget - Math.round(trip.budget * 0.9),
      icon: ShieldCheck,
    },
  ]
  const reserveBudget = Math.max(0, trip.budget - Math.round(trip.budget * 0.9))
  const usableBudget = Math.max(0, trip.budget - reserveBudget)
  const perPersonBudget =
    trip.travellers > 0 ? trip.budget / trip.travellers : trip.budget
  const perDayBudget = trip.days > 0 ? trip.budget / trip.days : trip.budget

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="#" aria-label="Travel Planner AI home">
          <span className="brand-mark">
            <Compass size={21} strokeWidth={2.2} />
          </span>
          <span>
            travel<span className="brand-light">planner</span>
            <sup> AI</sup>
          </span>
        </a>
        <nav className={mobileMenu ? 'nav-links open' : 'nav-links'}>
          <a href="#explore" onClick={() => setMobileMenu(false)}>
            {t.navExplore}
          </a>
          <a href="#how" onClick={() => setMobileMenu(false)}>
            {t.navHow}
          </a>
          <a href="#agent-workspace" onClick={() => setMobileMenu(false)}>
            {t.navAgencies}
          </a>
        </nav>
        <div className="top-actions">
          <label className="language-select" aria-label="Choose language">
            <Globe2 size={16} />
            <select
              value={lang}
              onChange={(e) => setLang(e.target.value as Lang)}
            >
              <option value="en">EN</option>
              <option value="bn">বাংলা</option>
              <option value="hi">हिन्दी</option>
            </select>
            <ChevronDown size={13} />
          </label>
          <a className="sign-in" href="#agent-workspace">
            {t.signIn}
          </a>
          <button
            className="menu-toggle"
            onClick={() => setMobileMenu((v) => !v)}
            aria-label="Toggle menu"
          >
            {mobileMenu ? <X /> : <Menu />}
          </button>
        </div>
      </header>

      <main>
        <section className="hero">
          <div className="hero-photo" />
          <div className="hero-shade" />
          <div className="hero-content">
            <div className="eyebrow">
              <span className="eyebrow-line" /> {t.eyebrow}
            </div>
            <h1>
              {t.titleA}
              <br />
              <em>{t.titleB}</em>
            </h1>
            <p>{t.subtitle}</p>
            <div className="hero-buttons">
              <a href="#planner" className="button button-primary">
                {t.start}
                <ArrowRight size={17} />
              </a>
              <a href="#explore" className="button button-glass">
                {t.explore}
              </a>
            </div>
            <div className="hero-foot">
              <span className="avatar-stack">
                <i>✦</i>
                <i>✈</i>
                <i>⌖</i>
              </span>
              <span>{t.trusted}</span>
            </div>
          </div>
          <div className="hero-note">
            <span className="note-dot" /> Thoughtfully planned, beautifully
            travelled
          </div>
        </section>

        <section className="planner-section section-wrap" id="planner">
          <div className="section-heading">
            <div>
              <div className="kicker">
                <Sparkles size={14} /> AI TRIP BUILDER
              </div>
              <h2>{t.planTitle}</h2>
              <p>{t.planSub}</p>
            </div>
            <div className="step-indicator">
              <span>01</span>
              <i /> <span>02</span>
              <i /> <span>03</span>
            </div>
          </div>
          <div className="planner-card">
            <div className="form-grid">
              <label className="field">
                <span>
                  <MapPin size={15} />
                  {t.from}
                </span>
                <select
                  value={trip.origin}
                  onChange={(e) => update('origin', e.target.value)}
                >
                  {getSupportedOrigins().map((city) => (
                    <option key={city} value={city}>
                      {city}
                    </option>
                  ))}
                </select>
              </label>
              <label className="field">
                <span>
                  <Search size={15} />
                  {t.destination}
                </span>
                <select
                  value={trip.destination}
                  onChange={(e) => update('destination', e.target.value)}
                >
                  {completedDestinationOptions[lang].map((destination) => (
                    <option key={destination.value} value={destination.value}>
                      {destination.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="field">
                <span>
                  <TrainFront size={15} />
                  {ct.travelMode}
                </span>
                <select
                  value={trip.travelMode}
                  onChange={(e) => update('travelMode', e.target.value)}
                >
                  <option
                    value="car-from-origin"
                    disabled={trip.destination === 'Goa'}
                  >
                    {trip.destination === 'Goa'
                      ? `${ct.carMode} — ${lang === 'bn' ? 'গোয়ার জন্য নয়' : lang === 'hi' ? 'गोवा के लिए नहीं' : 'not for Goa'}`
                      : ct.carMode}
                  </option>
                  <option value="public-to-hub">{ct.publicMode}</option>
                </select>
              </label>
              <label className="field">
                <span>
                  <CalendarDays size={15} />
                  {t.departureDate}
                </span>
                <input
                  type="date"
                  value={trip.startDate}
                  min={new Date().toLocaleDateString('en-CA')}
                  onChange={(e) => update('startDate', e.target.value)}
                />
              </label>
              <label className="field">
                <span>
                  <CalendarDays size={15} />
                  {t.dates}
                </span>
                <select
                  value={trip.days}
                  onChange={(e) => update('days', Number(e.target.value))}
                >
                  {[2, 3, 4, 5, 6, 7, 8, 10, 12, 14].map((n) => (
                    <option key={n} value={n}>
                      {n} {t.days}
                    </option>
                  ))}
                </select>
              </label>
              <label className="field">
                <span>
                  <Users size={15} />
                  {ct.adults}
                </span>
                <select
                  value={trip.adults}
                  onChange={(e) => update('adults', Number(e.target.value))}
                >
                  {Array.from({ length: 16 }, (_, i) => i).map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </select>
              </label>
              <label className="field">
                <span>
                  <Users size={15} />
                  {ct.children}
                </span>
                <select
                  value={trip.children}
                  onChange={(e) => update('children', Number(e.target.value))}
                >
                  {Array.from({ length: 11 }, (_, i) => i).map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </select>
              </label>
              <label className="field">
                <span>
                  <Users size={15} />
                  {ct.seniors}
                </span>
                <select
                  value={trip.seniors}
                  onChange={(e) => update('seniors', Number(e.target.value))}
                >
                  {Array.from({ length: 11 }, (_, i) => i).map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </select>
              </label>
              {trip.children > 0 && (
                <label className="field">
                  <span>
                    <Users size={15} />
                    {ct.youngChildren} {rateMetadata.childPolicy.childUnderAge}
                  </span>
                  <select
                    value={trip.youngChildren}
                    onChange={(e) =>
                      update(
                        'youngChildren',
                        Math.min(trip.children, Number(e.target.value)),
                      )
                    }
                  >
                    {Array.from({ length: trip.children + 1 }, (_, i) => i).map(
                      (n) => (
                        <option key={n} value={n}>
                          {n}
                        </option>
                      ),
                    )}
                  </select>
                </label>
              )}
              <label className="field">
                <span>
                  <TrainFront size={15} />
                  {ct.vehicle}
                </span>
                <select
                  value={trip.vehicle}
                  onChange={(e) => update('vehicle', e.target.value)}
                >
                  <option value="sedan">Sedan</option>
                  <option value="innova">Innova / Ertiga</option>
                  <option value="tempoTraveller">Tempo Traveller</option>
                </select>
              </label>
              <label className="field">
                <span>
                  <Users size={15} />
                  {ct.agency}
                </span>
                <select
                  value={selectedAgencyId}
                  onChange={(e) => setSelectedAgencyId(e.target.value)}
                >
                  <option value="">{ct.marketReference}</option>
                  {destinationAgencies.map((agency) => (
                    <option key={agency.id} value={agency.id}>
                      {agency.name}
                      {agency.sample ? ' · SAMPLE' : ''}
                    </option>
                  ))}
                </select>
              </label>
              <label className="field">
                <span>
                  <Hotel size={15} />
                  {ct.hotel}
                </span>
                <select
                  value={trip.hotelCategory}
                  onChange={(e) => update('hotelCategory', e.target.value)}
                >
                  <option value="budget">Budget</option>
                  <option value="standard">Standard</option>
                  <option value="premium">Premium</option>
                </select>
              </label>
              <label className="field">
                <span>
                  <CalendarDays size={15} />
                  {ct.season}
                </span>
                <select
                  value={trip.season}
                  onChange={(e) => update('season', e.target.value)}
                >
                  <option value="offSeason">Off-season</option>
                  <option value="normal">Normal</option>
                  <option value="summer">Summer</option>
                  <option value="puja">Puja</option>
                  <option value="christmasNewYear">Christmas / New Year</option>
                  <option value="monsoon">Monsoon</option>
                </select>
              </label>
              <label className="field">
                <span>
                  <Wallet size={15} />
                  {t.budget}
                </span>
                <input
                  type="number"
                  min="1000"
                  step="1000"
                  value={trip.budget}
                  onChange={(e) =>
                    update('budget', Math.max(0, Number(e.target.value)))
                  }
                />
              </label>
              <label className="field">
                <span>
                  <Compass size={15} />
                  {t.style}
                </span>
                <select
                  value={trip.style}
                  onChange={(e) => update('style', e.target.value)}
                >
                  {[
                    'Balanced',
                    'Adventure',
                    'Relaxed',
                    'Family',
                    'Culture & food',
                  ].map((s, i) => (
                    <option key={s} value={s}>
                      {t.styles[i]}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <div className="planner-bottom">
              <span className="secure-note">
                <ShieldCheck size={15} /> Your trip details stay yours
              </span>
              <button className="button button-primary" onClick={requestAiPlan}>
                {t.generate}
                <Sparkles size={16} />
              </button>
            </div>
          </div>
          <TravelChat
            lang={lang}
            initialPrompt={chatPrompt}
            promptRevision={chatPromptRevision}
            destination={trip.destination}
            origin={trip.origin}
            startDate={trip.startDate}
            days={trip.days}
            travellers={trip.travellers}
            adults={trip.adults}
            children={trip.children}
            youngChildren={trip.youngChildren}
            seniors={trip.seniors}
            budget={trip.budget}
            vehicle={trip.vehicle}
            hotelCategory={trip.hotelCategory}
            season={trip.season}
            travelMode={trip.travelMode}
            style={trip.style}
            costEstimate={costEstimate}
          />
          <div className="cost-estimate-card" aria-live="polite">
            {costEstimate?.rateStatus === 'PLACEHOLDER' && (
              <p className="cost-estimate-demo-banner">{ct.demoBanner}</p>
            )}
            <div className="cost-estimate-heading">
              <div>
                <div className="kicker">DETERMINISTIC COST PREVIEW</div>
                <h3>
                  {costEstimate
                    ? lang === 'bn'
                      ? 'প্রাথমিক খরচের হিসাব'
                      : lang === 'hi'
                        ? 'प्रारंभिक लागत अनुमान'
                        : 'Starter cost estimate'
                    : lang === 'bn'
                      ? 'এখনও খরচের হিসাব উপলভ্য নয়'
                      : lang === 'hi'
                        ? 'लागत अनुमान अभी उपलब्ध नहीं'
                        : 'Cost estimate not available yet'}
                </h3>
              </div>
              <span className="estimate-label">
                {costEstimate?.rateSource ??
                  (lang === 'bn'
                    ? 'যাচাইকৃত রেটের অপেক্ষায়'
                    : lang === 'hi'
                      ? 'सत्यापित दरों की प्रतीक्षा'
                      : 'Awaiting verified rates')}
              </span>
            </div>
            {costEstimate ? (
              <>
                <p className="cost-estimate-warning">
                  {lang === 'bn'
                    ? 'বুকিংয়ের আগে নির্বাচিত rate source-এর সঙ্গে চূড়ান্ত মূল্য নিশ্চিত করুন।'
                    : lang === 'hi'
                      ? 'बुकिंग से पहले चुने गए rate source से अंतिम कीमत की पुष्टि करें।'
                      : 'Confirm the final price with the selected rate source before booking.'}
                </p>
                {costEstimate.agencySample && (
                  <p className="cost-estimate-warning" role="status">
                    <strong>{ct.sampleAgency}</strong>
                  </p>
                )}
                {costEstimate.rateStatus === 'AGENCY' && (
                  <p className="cost-estimate-warning">
                    {ct.rateUpdated}: {costEstimate.rateUpdatedAt}
                  </p>
                )}
                {costEstimate.ratesMayBeOutdated && (
                  <p className="cost-estimate-warning">
                    {lang === 'bn'
                      ? 'রেট ৯০ দিনের বেশি পুরনো হতে পারে।'
                      : lang === 'hi'
                        ? 'दरें 90 दिनों से अधिक पुरानी हो सकती हैं।'
                        : 'Rates may be outdated (older than 90 days).'}{' '}
                    · {costEstimate.rateUpdatedAt}
                  </p>
                )}
                {costEstimate.rateStatus === 'PLACEHOLDER' && (
                  <p className="cost-estimate-warning">
                    {lang === 'bn'
                      ? 'সমস্ত অঙ্ক PLACEHOLDER—যাচাইকৃত বাজারদর নয়।'
                      : lang === 'hi'
                        ? 'सभी आंकड़े PLACEHOLDER हैं—सत्यापित बाजार दरें नहीं।'
                        : 'Every figure is a PLACEHOLDER, not a verified market rate.'}
                  </p>
                )}
                {costEstimate.rateStatus === 'AGENCY' &&
                !costEstimate.agencySample ? (
                  <>
                    <div className="cost-estimate-total">
                      <span>{ct.total}</span>
                      <strong>{formatINRRange(costEstimate.total)}</strong>
                    </div>
                    <div className="cost-estimate-lines">
                      {costEstimate.lines.map((line) => (
                        <div key={line.key}>
                          <span>
                            {ct[line.key as keyof typeof ct] ?? line.key}
                          </span>
                          <b>{formatINRRange(line.amount)}</b>
                        </div>
                      ))}
                      <div>
                        <span>{ct.subtotal}</span>
                        <b>{formatINRRange(costEstimate.subtotal)}</b>
                      </div>
                      <div>
                        <span>{ct.buffer}</span>
                        <b>{formatINRRange(costEstimate.buffer)}</b>
                      </div>
                    </div>
                  </>
                ) : (
                  <p className="cost-estimate-warning" role="status">
                    {lang === 'bn'
                      ? 'যাচাইকৃত এজেন্সি রেট সংযুক্ত না হওয়া পর্যন্ত মোট খরচ বা item-wise rate দেখানো হচ্ছে না। এই নমুনা অঙ্ক দিয়ে গ্রাহককে quotation দেবেন না।'
                      : lang === 'hi'
                        ? 'सत्यापित एजेंसी दरें जुड़ने तक कुल लागत या मदवार दरें नहीं दिखाई जाएंगी। इन नमूना आंकड़ों से ग्राहक को कोटेशन न दें।'
                        : 'Total and itemised prices are hidden until verified agency rates are connected. Do not quote customers using sample figures.'}
                  </p>
                )}
                <div className="cost-estimate-meta">
                  <span>
                    {costEstimate.adults} {ct.adults} · {costEstimate.children}{' '}
                    {ct.children} · {costEstimate.seniors} {ct.seniors} ·{' '}
                    {costEstimate.rooms} {ct.rooms} · {costEstimate.nights}{' '}
                    {ct.nights} · {costEstimate.vehicle} · {ct.route}{' '}
                    {costEstimate.routeKmRoundTrip} km + {ct.local}{' '}
                    {costEstimate.localSightseeingKm} km ({ct.totalKm}:{' '}
                    {costEstimate.totalKm} km)
                  </span>
                  {costEstimate.rateStatus === 'AGENCY' &&
                    !costEstimate.agencySample && (
                      <span>
                        {ct.perPerson}: {formatINRRange(costEstimate.perPerson)}{' '}
                        · {ct.perDay}: {formatINRRange(costEstimate.perDay)}
                      </span>
                    )}
                </div>
                {costEstimate.feasibilityWarning && (
                  <p className="cost-estimate-warning">{ct.feasibility}</p>
                )}
                {costEstimate.daysTooFewForRoute && (
                  <p className="cost-estimate-warning">{ct.tooFew}</p>
                )}
                {costEstimate.rateStatus === 'AGENCY' &&
                  !costEstimate.agencySample && (
                    <p className="cost-estimate-budget">
                      {costEstimate.budgetStatus === 'over'
                        ? ct.budgetOver
                        : costEstimate.budgetStatus === 'tight'
                          ? ct.budgetTight
                          : ct.budgetWithin}{' '}
                      {ct.notQuote}
                    </p>
                  )}
              </>
            ) : (
              <p className="cost-estimate-warning">
                {costError?.error === 'origin-not-supported'
                  ? ct.originError
                  : costError?.error === 'travel-mode-unavailable'
                    ? ct.modeError
                    : costError?.error === 'agency-does-not-serve-destination'
                      ? ct.agencyDestinationError
                      : costError?.error === 'agency-does-not-offer-vehicle'
                        ? ct.agencyVehicleError
                        : costError?.error === 'agency-not-verified'
                          ? ct.agencyNotVerifiedError
                          : costError?.error === 'agency-not-found'
                            ? ct.agencyNotFoundError
                            : ct.destinationError}
              </p>
            )}
          </div>
        </section>

        <section className="destinations-section section-wrap" id="explore">
          <div className="section-heading compact">
            <div>
              <div className="kicker">FIND YOUR SOMEWHERE</div>
              <h2>{t.popular}</h2>
              <p>{t.popularSub}</p>
            </div>
            <a className="text-link" href="#planner">
              {t.viewAll}
              <ArrowUpRight size={16} />
            </a>
          </div>
          <div className="destination-grid">
            {places.map((place, i) => {
              const Icon = place.icon
              return (
                <button
                  className="destination-card"
                  key={place.name}
                  onClick={() => {
                    update('destination', place.name)
                    document
                      .getElementById('planner')
                      ?.scrollIntoView({ behavior: 'smooth' })
                  }}
                >
                  <img
                    src={
                      place.image.startsWith('http')
                        ? place.image
                        : `https://images.unsplash.com/${place.image}?auto=format&fit=crop&w=900&q=85`
                    }
                    alt={`${place.name} travel destination`}
                  />
                  <span className="destination-overlay" />
                  <span className="destination-tag">
                    <Icon size={13} />
                    {place.tag}
                  </span>
                  <span className="destination-info">
                    <span>
                      <strong>{t.destinations[i]}</strong>
                      <small>{place.country}</small>
                    </span>
                    <span className="round-arrow">
                      <ArrowUpRight size={18} />
                    </span>
                  </span>
                </button>
              )
            })}
          </div>
        </section>

        <section className="guide-section section-wrap" id="destination-guide">
          <div className="section-heading compact">
            <div>
              <div className="kicker">
                <Compass size={14} /> DESTINATION DISCOVERY
              </div>
              <h2>
                {lang === 'bn'
                  ? 'গন্তব্যকে জানুন, তারপর ভ্রমণ করুন'
                  : lang === 'hi'
                    ? 'जगह को जानें, फिर यात्रा करें'
                    : 'Discover the place before you go'}
              </h2>
              <p>
                {lang === 'bn'
                  ? 'ইতিহাস, সংস্কৃতি, স্থানীয় খাবার ও উল্লেখযোগ্য আকর্ষণ একসঙ্গে।'
                  : lang === 'hi'
                    ? 'इतिहास, संस्कृति, स्थानीय भोजन और प्रमुख आकर्षण एक साथ।'
                    : 'History, culture, local food and memorable attractions in one place.'}
              </p>
            </div>
          </div>
          {destinationGuides[canonicalDestination] ? (
            <div className="guide-card">
              <div className="guide-heading">
                <span className="guide-pin">
                  <MapPin size={18} />
                </span>
                <div>
                  <h3>{trip.destination}</h3>
                  <small>
                    {lang === 'bn'
                      ? 'নির্বাচিত গন্তব্যের পরিচিতি'
                      : lang === 'hi'
                        ? 'चुने गए गंतव्य का परिचय'
                        : 'Destination overview'}
                  </small>
                </div>
              </div>
              <div className="guide-grid">
                {(
                  [
                    [
                      lang === 'bn'
                        ? 'ইতিহাস'
                        : lang === 'hi'
                          ? 'इतिहास'
                          : 'History',
                      destinationGuides[canonicalDestination].history,
                    ],
                    [
                      lang === 'bn'
                        ? 'সংস্কৃতি'
                        : lang === 'hi'
                          ? 'संस्कृति'
                          : 'Culture',
                      destinationGuides[canonicalDestination].culture,
                    ],
                    [
                      lang === 'bn'
                        ? 'স্থানীয় খাবার'
                        : lang === 'hi'
                          ? 'स्थानीय भोजन'
                          : 'Local food',
                      destinationGuides[canonicalDestination].food,
                    ],
                    [
                      lang === 'bn'
                        ? 'উল্লেখযোগ্য আকর্ষণ'
                        : lang === 'hi'
                          ? 'मुख्य आकर्षण'
                          : 'Top attractions',
                      destinationGuides[canonicalDestination].attractions,
                    ],
                    [
                      lang === 'bn'
                        ? 'বিশেষ অভিজ্ঞতা'
                        : lang === 'hi'
                          ? 'खास अनुभव'
                          : 'Unique experiences',
                      destinationGuides[canonicalDestination].experience,
                    ],
                  ] as [string, string][]
                ).map(([heading, detail]) => (
                  <article className="guide-item" key={heading}>
                    <h4>{heading}</h4>
                    <p>{detail}</p>
                  </article>
                ))}
              </div>
              <p className="guide-source">
                {lang === 'bn'
                  ? 'তথ্য: প্রাথমিক গন্তব্য-পরিচিতি। ভ্রমণের আগে স্থানীয় সরকারি পর্যটন দপ্তর থেকে সময়সূচি, প্রবেশমূল্য ও বিধিনিষেধ যাচাই করুন।'
                  : lang === 'hi'
                    ? 'जानकारी: प्रारंभिक गंतव्य परिचय। यात्रा से पहले स्थानीय आधिकारिक पर्यटन स्रोत से समय, शुल्क और नियम जाँचें।'
                    : 'Source note: introductory destination guide. Verify timings, entry fees and restrictions with official local tourism sources before travel.'}
              </p>
            </div>
          ) : (
            <div className="guide-empty">
              <Compass size={22} />
              <p>
                {lang === 'bn'
                  ? 'আপনার দেওয়া গন্তব্যের জন্য নির্ভরযোগ্য তথ্যসূত্র যাচাই করে ইতিহাস, সংস্কৃতি, খাবার ও আকর্ষণের বিবরণ যোগ করা হবে। এই মুহূর্তে যাচাইকৃত গাইড উপলব্ধ নেই—তাই অনুমান করে তথ্য দেখানো হচ্ছে না।'
                  : lang === 'hi'
                    ? 'आपके गंतव्य के लिए विश्वसनीय स्रोत जाँचकर इतिहास, संस्कृति, भोजन और आकर्षण जोड़े जाएंगे। अभी सत्यापित गाइड उपलब्ध नहीं है, इसलिए अनुमानित जानकारी नहीं दिखाई जा रही।'
                    : 'A destination guide will be added after checking reliable sources for your destination. No verified guide is available yet, so we will not invent details.'}
              </p>
            </div>
          )}
        </section>

        <section className="why-section" id="how">
          <div className="section-wrap">
            <div className="section-heading centered">
              <div className="kicker">LESS GUESSWORK, MORE GETAWAY</div>
              <h2>{t.why}</h2>
              <p>{t.whySub}</p>
            </div>
            <div className="benefit-grid">
              <article className="benefit">
                <span className="benefit-icon">
                  <Wallet />
                </span>
                <h3>{t.smart}</h3>
                <p>{t.smartText}</p>
              </article>
              <article className="benefit">
                <span className="benefit-icon">
                  <Sparkles />
                </span>
                <h3>{t.personal}</h3>
                <p>{t.personalText}</p>
              </article>
              <article className="benefit">
                <span className="benefit-icon">
                  <Compass />
                </span>
                <h3>{t.clear}</h3>
                <p>{t.clearText}</p>
              </article>
            </div>
          </div>
        </section>

        <section className="sample-section section-wrap">
          <div className="sample-image">
            <img
              src={
                samplePlan.image.startsWith('http')
                  ? samplePlan.image
                  : `https://images.unsplash.com/${samplePlan.image}?auto=format&fit=crop&w=1100&q=85`
              }
              alt={samplePlan.alt}
            />
            <span className="image-caption">
              <MapPin size={14} /> {samplePlan.caption}
            </span>
          </div>
          <div className="sample-content">
            <div className="kicker">
              <Sparkles size={14} />
              {t.sample}
            </div>
            <h2>
              {t.itinerary} · {canonicalDestination}
            </h2>
            <p className="sample-disclaimer">{t.illustrative}</p>
            <div className="timeline">
              {sampleDays.map((day, index) => (
                <div className="timeline-item" key={day.title}>
                  <span>{String(index + 1).padStart(2, '0')}</span>
                  <div>
                    <h3>{day.title}</h3>
                    <p>{day.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="budget-section section-wrap">
          <div className="budget-card">
            <div className="budget-copy">
              <div className="kicker">
                <Wallet size={14} /> PLAN WITH CLARITY
              </div>
              <h2>{t.estimated}</h2>
              <p>
                Build a trip that feels right for you, with a clear view of
                where your budget could go.
              </p>
              <strong className="budget-total">
                {currency.format(trip.budget)}
              </strong>
              <small>Illustrative budget envelope · not market prices</small>
            </div>
            <div className="budget-breakdown">
              {budgetRows.map((row) => (
                <div className="budget-row" key={row.label}>
                  <div className="budget-label">
                    <span>
                      <row.icon size={16} />
                      {row.label}
                    </span>
                    <b>{currency.format(row.amount)}</b>
                  </div>
                  <div className="bar-track">
                    <i
                      style={{
                        width: `${trip.budget ? (row.amount / trip.budget) * 100 : 0}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
          <p className="fine-print">
            <ShieldCheck size={14} />
            {t.note}
          </p>
        </section>

        <AgentWorkspace
          lang={lang}
          origin={trip.origin}
          destination={trip.destination}
          departureDate={trip.startDate}
          days={trip.days}
          travellers={trip.travellers}
          estimate={costEstimate}
        />
        <EnquiryBoard lang={lang} />
      </main>

      <footer className="footer">
        <a className="brand footer-brand" href="#">
          <span className="brand-mark">
            <Compass size={19} />
          </span>
          <span>
            travel<span className="brand-light">planner</span>
            <sup> AI</sup>
          </span>
        </a>
        <span>{t.footer}</span>
        <small>{t.footerSub}</small>
      </footer>

      {showPlan && (
        <div
          className="modal-backdrop"
          role="presentation"
          onClick={() => setShowPlan(false)}
        >
          <section
            className="plan-modal proposal-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-title"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="modal-close"
              onClick={() => setShowPlan(false)}
              aria-label="Close"
            >
              <X />
            </button>
            <div className="modal-kicker">
              <Sparkles size={15} />{' '}
              {lang === 'bn'
                ? 'সম্পূর্ণ ট্যুর প্রস্তাব'
                : lang === 'hi'
                  ? 'पूरा यात्रा प्रस्ताव'
                  : 'DETAILED TOUR PROPOSAL'}
            </div>
            <h2 id="modal-title">
              {trip.origin || '—'} → {trip.destination || '—'}
            </h2>
            <p>
              {trip.travellers} {t.people} · {trip.days} {t.days} ·{' '}
              {currency.format(trip.budget)}{' '}
              {lang === 'bn'
                ? 'সর্বোচ্চ বাজেট'
                : lang === 'hi'
                  ? 'अधिकतम बजट'
                  : 'budget ceiling'}
              {trip.startDate
                ? ' · ' +
                  (lang === 'bn' ? 'যাত্রা: ' : 'Departure: ') +
                  new Date(trip.startDate + 'T00:00:00').toLocaleDateString(
                    lang === 'bn' ? 'bn-IN' : lang === 'hi' ? 'hi-IN' : 'en-IN',
                  )
                : ''}
            </p>
            {trip.destination.trim().toLowerCase() === 'darjeeling' &&
            trip.origin.trim().toLowerCase() === 'kolkata' &&
            trip.days === 5 ? (
              (() => {
                const n = trip.travellers
                const costs = [
                  {
                    label:
                      lang === 'bn'
                        ? 'কলকাতা–NJP যাওয়া-আসা ট্রেন'
                        : 'Kolkata–NJP return train fare',
                  },
                  {
                    label:
                      lang === 'bn'
                        ? 'দার্জিলিংয়ে ৩ রাত হোটেল / হোমস্টে'
                        : '3 hotel / homestay nights',
                  },
                  {
                    label:
                      lang === 'bn'
                        ? 'NJP–দার্জিলিং যাওয়া-আসার গাড়ি'
                        : 'NJP–Darjeeling return transfer',
                  },
                  {
                    label:
                      lang === 'bn'
                        ? 'স্থানীয় দর্শন ও গাড়ি'
                        : 'Local sightseeing and vehicle',
                  },
                  {
                    label:
                      lang === 'bn' ? 'খাবার ও পানীয়' : 'Food and refreshments',
                  },
                  {
                    label:
                      lang === 'bn'
                        ? 'টয় ট্রেন ও প্রবেশমূল্য'
                        : 'Toy train and entry fees',
                  },
                  {
                    label:
                      lang === 'bn' ? 'জরুরি সংরক্ষিত অর্থ' : 'Emergency reserve',
                  },
                ]
                const money = (v: number) => currency.format(v)
                const reserve = Math.round(trip.budget * 0.1)
                const spendLimit = trip.budget - reserve
                const days = [
                  [
                    lang === 'bn'
                      ? 'কলকাতা থেকে NJP রওনা'
                      : 'Kolkata to NJP overnight train',
                    lang === 'bn'
                      ? 'রাতের ট্রেনে যাত্রা। ট্রেনের নির্দিষ্ট সময় ও আসন IRCTC-তে যাত্রার তারিখ দিয়ে যাচাই করুন।'
                      : 'Board an overnight train to NJP. Confirm train timing and berth availability on IRCTC for the chosen date.',
                  ],
                  [
                    lang === 'bn'
                      ? 'NJP থেকে দার্জিলিং ও চৌরাস্তা'
                      : 'NJP to Darjeeling and Chowrasta',
                    lang === 'bn'
                      ? 'NJP থেকে প্রায় ৭০–৮১ কিমি, গাড়িতে আনুমানিক ৩ ঘণ্টা। হোটেলে চেক-ইন, বিশ্রাম, সন্ধ্যায় Mall Road ও Chowrasta।'
                      : 'About 70–81 km from NJP; allow roughly 3 hours by road. Check in, rest, then take an easy evening walk around Mall Road and Chowrasta.',
                  ],
                  [
                    lang === 'bn'
                      ? 'টাইগার হিল ও ঘুম–বাতাসিয়া দর্শন'
                      : 'Tiger Hill, Ghoom and Batasia Loop',
                    lang === 'bn'
                      ? 'ভোরে আবহাওয়া অনুকূলে থাকলে সূর্যোদয়। এরপর Batasia Loop ও Ghoom Monastery; দুপুরে বিশ্রাম, বিকেলে Himalayan Mountaineering Institute / Zoo (খোলার দিন আগে যাচাই করুন)।'
                      : 'Early Tiger Hill sunrise if weather permits, then Batasia Loop and Ghoom Monastery. Rest after lunch; visit the Himalayan Mountaineering Institute / Zoo only after checking its opening day.',
                  ],
                  [
                    lang === 'bn'
                      ? 'চা বাগান, পিস প্যাগোডা ও টয় ট্রেন'
                      : 'Tea estate, Peace Pagoda and toy train',
                    lang === 'bn'
                      ? 'সকালে Happy Valley Tea Estate (ভিজিটর প্রবেশ নিশ্চিত করে), পরে Japanese Temple ও Peace Pagoda। বিকেলে নির্ধারিত আসন পেলে heritage toy-train joy ride।'
                      : 'Visit Happy Valley Tea Estate (confirm visitor access), then the Japanese Temple and Peace Pagoda. Take a heritage toy-train joy ride if a suitable departure is available.',
                  ],
                  [
                    lang === 'bn'
                      ? 'দার্জিলিং থেকে NJP হয়ে কলকাতা ফেরা'
                      : 'Return to Kolkata via NJP',
                    lang === 'bn'
                      ? 'সকালে চেক-আউট করে NJP-র উদ্দেশে রওনা। ট্রেন ছাড়ার যথেষ্ট আগে স্টেশনে পৌঁছন; রাতের ট্রেনে কলকাতা ফেরা।'
                      : 'Check out and travel back to NJP in the morning. Reach the station well before your train; return to Kolkata by train.',
                  ],
                ]
                return (
                  <div>
                    <div className="proposal-notice">
                      <ShieldCheck size={17} />
                      <span>
                        {lang === 'bn'
                          ? 'দার্জিলিংয়ের জন্য ৫ দিনের নমুনা ভ্রমণসূচি। নিচের কোনো ভাড়া বা হোটেল মূল্য লাইভ যাচাই করা হয়নি; তাই অনুমানকে নিশ্চিত দাম হিসেবে দেখানো হচ্ছে না।'
                          : 'A 5-day Darjeeling sample itinerary. Fares and hotel prices below have not been checked live, so no unverified amount is presented as a confirmed price.'}
                      </span>
                    </div>
                    <div className="proposal-section">
                      <h3>
                        1. {lang === 'bn' ? 'ভ্রমণের সারাংশ' : 'Trip summary'}
                      </h3>
                      <div className="proposal-facts">
                        <span>
                          <b>Route</b>
                          {trip.origin} → NJP → Darjeeling
                        </span>
                        <span>
                          <b>Duration</b>5 days / 4 nights (1 train night each
                          way, 3 hotel nights)
                        </span>
                        <span>
                          <b>Travellers</b>
                          {n}
                        </span>
                        <span>
                          <b>Departure date</b>
                          {trip.startDate || 'Not selected'}
                        </span>
                        <span>
                          <b>Budget ceiling</b>
                          {money(trip.budget)}
                        </span>
                      </div>
                    </div>
                    <div className="proposal-section">
                      <h3>
                        2.{' '}
                        {lang === 'bn'
                          ? 'বাজেটের বিস্তারিত'
                          : 'Budget checklist'}
                      </h3>
                      <div className="proposal-costs">
                        {costs.map((row) => (
                          <div key={row.label}>
                            <span>{row.label}</span>
                            <b>
                              {lang === 'bn'
                                ? 'তারিখ অনুযায়ী কোটেশন প্রয়োজন'
                                : 'Date-specific quote required'}
                            </b>
                          </div>
                        ))}
                      </div>
                      <div className="proposal-total">
                        <span>
                          {lang === 'bn'
                            ? 'মোট বাজেটের সীমা'
                            : 'Total budget ceiling'}
                        </span>
                        <b>{money(trip.budget)}</b>
                      </div>
                      <p className="proposal-muted">
                        {lang === 'bn'
                          ? '১০% জরুরি সংরক্ষণ: '
                          : '10% emergency reserve: '}
                        {money(reserve)} ·{' '}
                        {lang === 'bn'
                          ? 'মূল ভ্রমণ খরচের সর্বোচ্চ সীমা: '
                          : 'Maximum core trip spend: '}
                        {money(spendLimit)}.{' '}
                        {lang === 'bn'
                          ? 'লাইভ ট্রেন ভাড়া, হোটেল কোটেশন ও গাড়ির দর না পাওয়া পর্যন্ত মোট খরচ, উদ্বৃত্ত বা ঘাটতি নিশ্চিত করা যাবে না।'
                          : 'A final total, surplus or shortfall cannot be confirmed until live train fares, hotel quotes and vehicle rates are obtained.'}
                      </p>
                    </div>
                    <div className="proposal-section">
                      <h3>
                        3.{' '}
                        {lang === 'bn'
                          ? 'দিনভিত্তিক বিস্তারিত ভ্রমণসূচি'
                          : 'Detailed day-wise itinerary'}
                      </h3>
                      <div className="proposal-days">
                        {days.map((d, i) => (
                          <div className="proposal-day" key={i}>
                            <b>Day {i + 1}</b>
                            <div>
                              <strong>{d[0]}</strong>
                              <p>{d[1]}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="proposal-section">
                      <h3>
                        {lang === 'bn'
                          ? 'প্রতিদিনের দর্শন ও যাতায়াত পরিকল্পনা'
                          : 'Day-by-day sightseeing and local transport'}
                      </h3>
                      <p className="proposal-muted">
                        {lang === 'bn'
                          ? 'এটি একটি প্রাথমিক রুট সাজেশন। প্রতিটি দিনের জায়গা, দূরত্ব, ট্রাফিক ও খোলার সময় Maps ও স্থানীয় কর্তৃপক্ষের কাছে যাচাই করুন।'
                          : 'This is a starter route, not a confirmed tour schedule. Check each stop, road distance, traffic and opening hours on Maps and with local operators.'}
                      </p>
                      <div className="proposal-days">
                        {Array.from({ length: trip.days }, (_, i) => {
                          const themes = [
                            [
                              'Arrival, hotel check-in and nearby market',
                              'পৌঁছন, হোটেলে চেক-ইন ও কাছের বাজার',
                            ],
                            [
                              'Main landmark and top-rated sights',
                              'প্রধান দর্শনীয় স্থান ও জনপ্রিয় আকর্ষণ',
                            ],
                            [
                              'Culture, heritage and local food',
                              'সংস্কৃতি, ঐতিহ্য ও স্থানীয় খাবার',
                            ],
                            [
                              'Nature, viewpoint or day excursion',
                              'প্রকৃতি, ভিউপয়েন্ট বা একদিনের ভ্রমণ',
                            ],
                            [
                              'Flexible local exploration and shopping',
                              'নিজের মতো ঘোরা ও কেনাকাটা',
                            ],
                          ]
                          const item =
                            i === 0
                              ? themes[0]
                              : i === trip.days - 1
                                ? [
                                    'Check-out and return / onward journey',
                                    'হোটেল ছাড়ুন ও ফেরার / পরবর্তী যাত্রা',
                                  ]
                                : themes[1 + ((i - 1) % 4)]
                          const q = encodeURIComponent(
                            trip.destination +
                              ' ' +
                              (i === 0
                                ? 'hotel nearby market'
                                : i === trip.days - 1
                                  ? 'attractions route back to ' + trip.origin
                                  : item[0]),
                          )
                          return (
                            <div className="proposal-day" key={i}>
                              <b>Day {i + 1}</b>
                              <div>
                                <strong>
                                  {lang === 'bn' ? item[1] : item[0]}
                                </strong>
                                <p>
                                  {lang === 'bn'
                                    ? 'এই দিনের কাছাকাছি দর্শনীয় স্থান, যাত্রাপথ ও সময় দেখতে Maps খুলুন।'
                                    : 'Open the map to choose nearby sights, arrange the route and check current journey times.'}{' '}
                                  <a
                                    href={`https://www.google.com/maps/search/?api=1&query=${q}`}
                                    target="_blank"
                                    rel="noreferrer"
                                  >
                                    {lang === 'bn'
                                      ? 'এই দিনের জায়গা দেখুন ↗'
                                      : 'Explore this day on Maps ↗'}
                                  </a>
                                </p>
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    </div>
                    <div className="proposal-section">
                      <h3>
                        {lang === 'bn'
                          ? 'কাছাকাছি হোটেল, ক্যাব ও গাড়ি'
                          : 'Nearby hotels, cabs and car hire'}
                      </h3>
                      <div className="proposal-guide">
                        <p>
                          <a
                            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent('hotels near ' + trip.destination)}`}
                            target="_blank"
                            rel="noreferrer"
                          >
                            {lang === 'bn'
                              ? 'গন্তব্যের কাছাকাছি হোটেল ও হোমস্টে দেখুন ↗'
                              : 'Find nearby hotels and homestays ↗'}
                          </a>
                        </p>
                        <p>
                          <a
                            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent('taxi cab car rental near ' + trip.destination)}`}
                            target="_blank"
                            rel="noreferrer"
                          >
                            {lang === 'bn'
                              ? 'কাছাকাছি ক্যাব, ট্যাক্সি ও গাড়ি ভাড়া দেখুন ↗'
                              : 'Find nearby cabs, taxis and car rentals ↗'}
                          </a>
                        </p>
                        <p>
                          <a
                            href={`https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(trip.origin)}&destination=${encodeURIComponent(trip.destination)}&travelmode=driving`}
                            target="_blank"
                            rel="noreferrer"
                          >
                            {lang === 'bn'
                              ? 'যাত্রার গাড়ির রুট ও ড্রাইভিং সময় দেখুন ↗'
                              : 'Check driving route and travel time ↗'}
                          </a>
                        </p>
                        <p>
                          <a
                            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent('sightseeing tour operator ' + trip.destination)}`}
                            target="_blank"
                            rel="noreferrer"
                          >
                            {lang === 'bn'
                              ? 'স্থানীয় Sightseeing গাড়ি ও ট্যুর অপারেটর দেখুন ↗'
                              : 'Find local sightseeing vehicles and tour operators ↗'}
                          </a>
                        </p>
                      </div>
                      <p className="proposal-muted">
                        {lang === 'bn'
                          ? 'এগুলি Maps-এর লাইভ সার্চ লিংক, যাচাইকৃত বুকিং নয়। হোটেলের দূরত্ব, রেটিং, খালি রুম, ক্যাবের ভাড়া, ড্রাইভারের নম্বর ও পারমিট সরাসরি যাচাই করে নেবেন।'
                          : 'These are live Maps search links, not verified bookings. Confirm hotel distance, rating, room availability, cab fare, driver contact and permits directly before paying.'}
                      </p>
                    </div>
                    <div className="proposal-section">
                      <h3>
                        4.{' '}
                        {lang === 'bn'
                          ? 'দর্শনীয় স্থান ও বিশেষ অভিজ্ঞতা'
                          : 'Attractions and special experiences'}
                      </h3>
                      <p className="proposal-muted">
                        Tiger Hill (weather-dependent Kanchenjunga sunrise),
                        Batasia Loop, Ghoom Monastery, Himalayan Mountaineering
                        Institute, Padmaja Naidu Himalayan Zoological Park,
                        Happy Valley Tea Estate, Japanese Temple, Peace Pagoda
                        and Darjeeling Himalayan Railway joy ride.
                      </p>
                    </div>
                    <div className="proposal-section">
                      <h3>
                        5.{' '}
                        {lang === 'bn'
                          ? 'ইতিহাস, সংস্কৃতি ও স্থানীয় খাবার'
                          : 'History, culture and local food'}
                      </h3>
                      <div className="proposal-guide">
                        <p>
                          <b>History:</b> Himalayan trade, tea cultivation and
                          the UNESCO-listed Darjeeling Himalayan Railway shaped
                          the town.
                        </p>
                        <p>
                          <b>Culture:</b> Nepali, Lepcha, Bhutia and Bengali
                          influences; monasteries, tea-estate heritage and local
                          festivals.
                        </p>
                        <p>
                          <b>Food:</b> Momos, thukpa, Nepali thali, sel roti,
                          aloo dum and Darjeeling tea. Local cafés and simple
                          thali meals help control costs.
                        </p>
                      </div>
                    </div>
                    <div className="proposal-section">
                      <h3>Weather, map and route</h3>
                      {weather ? (
                        <div className="proposal-guide">
                          <p>
                            <b>7-day forecast for {weather.place}</b>
                          </p>
                          <div className="proposal-costs">
                            {weather.daily.time.map((day, i) => (
                              <div key={day}>
                                <span>
                                  {new Date(
                                    day + 'T00:00:00',
                                  ).toLocaleDateString(
                                    lang === 'bn'
                                      ? 'bn-IN'
                                      : lang === 'hi'
                                        ? 'hi-IN'
                                        : 'en-IN',
                                    {
                                      weekday: 'short',
                                      day: 'numeric',
                                      month: 'short',
                                    },
                                  )}
                                </span>
                                <b>
                                  {weather.daily.temperature_2m_min[i]}°–
                                  {weather.daily.temperature_2m_max[i]}°C · Rain
                                  chance{' '}
                                  {weather.daily
                                    .precipitation_probability_max?.[i] ?? '—'}
                                  %
                                </b>
                              </div>
                            ))}
                          </div>
                          <p className="proposal-muted">
                            Forecasts cover only the next 7 days. Weather by{' '}
                            <a
                              href="https://open-meteo.com/"
                              target="_blank"
                              rel="noreferrer"
                            >
                              Open-Meteo ↗
                            </a>
                            .
                          </p>
                        </div>
                      ) : (
                        <p className="proposal-muted">
                          {weatherStatus === 'loading'
                            ? 'Finding destination and checking forecast…'
                            : 'Weather forecast is unavailable right now.'}
                        </p>
                      )}
                      {coordinates && (
                        <div className="proposal-guide">
                          <p>
                            <b>
                              Map: {coordinates.name}
                              {coordinates.country
                                ? ', ' + coordinates.country
                                : ''}
                            </b>
                          </p>
                          <iframe
                            title="Destination map"
                            loading="lazy"
                            width="100%"
                            height="260"
                            style={{ border: 0, borderRadius: 12 }}
                            src={`https://www.openstreetmap.org/export/embed.html?bbox=${coordinates.lon - 0.08}%2C${coordinates.lat - 0.06}%2C${coordinates.lon + 0.08}%2C${coordinates.lat + 0.06}&layer=mapnik&marker=${coordinates.lat}%2C${coordinates.lon}`}
                          ></iframe>
                          <p>
                            <a
                              href={`https://www.openstreetmap.org/?mlat=${coordinates.lat}&mlon=${coordinates.lon}#map=12/${coordinates.lat}/${coordinates.lon}`}
                              target="_blank"
                              rel="noreferrer"
                            >
                              Open full map ↗
                            </a>{' '}
                            · Map data ©{' '}
                            <a
                              href="https://www.openstreetmap.org/copyright"
                              target="_blank"
                              rel="noreferrer"
                            >
                              OpenStreetMap contributors
                            </a>
                          </p>
                        </div>
                      )}
                      <p className="proposal-muted">
                        Route:{' '}
                        <a
                          href={`https://www.google.com/maps/dir/${encodeURIComponent(trip.origin)}/Darjeeling`}
                          target="_blank"
                          rel="noreferrer"
                        >
                          Open directions from {trip.origin} to Darjeeling ↗
                        </a>
                        .
                      </p>
                    </div>
                    <div className="proposal-section">
                      <h3>
                        6.{' '}
                        {lang === 'bn'
                          ? 'হোটেল, গাড়ি ও যোগাযোগের তথ্য'
                          : 'Stay, transport and contact options'}
                      </h3>
                      <p className="proposal-muted">
                        {lang === 'bn'
                          ? 'নির্দিষ্ট তারিখ, কক্ষের ধরন, যাত্রী ও লাগেজ অনুযায়ী অন্তত ২–৩টি লিখিত হোটেল কোটেশন সংগ্রহ করুন। NJP–দার্জিলিং যাওয়া-আসা, স্থানীয় দর্শন ও অপেক্ষার সময়সহ গাড়ির লিখিত দর নিন।'
                          : 'Collect 2–3 written hotel quotes for the exact dates, room type, group size and luggage. Request written vehicle quotes covering NJP transfers, local sightseeing and waiting time.'}
                      </p>
                      <p className="proposal-muted">
                        {lang === 'bn'
                          ? 'যাচাই ছাড়া কোনো হোটেল বা গাড়ির ফোন নম্বর এখানে দেওয়া হচ্ছে না। অগ্রিম দেওয়ার আগে ব্যবসার পরিচয়, ঠিকানা, রিভিউ, গাড়ির নম্বর, মোট ভাড়া ও বাতিলের নিয়ম যাচাই করুন।'
                          : 'No hotel or vehicle phone number is shown without verification. Before paying an advance, verify business identity, address, reviews, vehicle registration, total fare and cancellation terms.'}
                      </p>
                    </div>
                    <div className="proposal-section">
                      <h3>
                        7.{' '}
                        {lang === 'bn'
                          ? 'বাজেট মূল্যায়ন ও যাচাইয়ের তালিকা'
                          : 'Budget assessment and booking checklist'}
                      </h3>
                      <p className="proposal-muted">
                        {lang === 'bn'
                          ? 'আপনার বাজেট সর্বোচ্চ সীমা। জরুরি সংরক্ষণ আলাদা রেখে বাকি অর্থের মধ্যে সব লিখিত কোটেশন মিলিয়ে পরিকল্পনা করুন।'
                          : 'Your budget is a hard ceiling. Keep the emergency reserve separate and fit all written quotes within the remaining amount.'}{' '}
                        Before booking: check train fare and seat availability
                        on IRCTC for the chosen date; obtain written hotel quote
                        including taxes; confirm shared/private transfer,
                        luggage and waiting charges; check toy-train schedule
                        and attraction opening days.{' '}
                        {trip.startDate
                          ? 'Departure date selected: ' + trip.startDate + '.'
                          : 'Departure date not selected; all rates and schedules remain date-dependent.'}
                      </p>
                    </div>
                  </div>
                )
              })()
            ) : (
              <div>
                <div className="proposal-notice">
                  <ShieldCheck size={17} />
                  <span>
                    {lang === 'bn'
                      ? 'এই গন্তব্যের জন্য পরিকল্পনা তৈরি করা হবে। নির্ভরযোগ্য তথ্য না পাওয়া পর্যন্ত ভাড়া, যোগাযোগ বা সময়সূচি অনুমান করে দেখানো হবে না।'
                      : 'A destination-specific plan will be prepared. Fares, contacts and schedules will not be guessed when reliable information is unavailable.'}
                  </span>
                </div>
                <div className="proposal-section">
                  <h3>1. Trip summary</h3>
                  <div className="proposal-facts">
                    <span>
                      <b>Route</b>
                      {trip.origin} → {trip.destination}
                    </span>
                    <span>
                      <b>Duration</b>
                      {trip.days} days / {Math.max(0, trip.days - 1)} nights
                    </span>
                    <span>
                      <b>Travellers</b>
                      {trip.travellers}
                    </span>
                    <span>
                      <b>Departure date</b>
                      {trip.startDate || 'Not selected'}
                    </span>
                    <span>
                      <b>Budget ceiling</b>
                      {currency.format(trip.budget)}
                    </span>
                  </div>
                </div>
                <div className="proposal-section">
                  <h3>2. Budget breakdown</h3>
                  <div className="proposal-costs">
                    {[
                      'Intercity train / flight / bus',
                      'Hotel or homestay',
                      'Local transport and transfers',
                      'Food and refreshments',
                      'Entry fees and activities',
                      'Emergency reserve',
                    ].map((label) => (
                      <div key={label}>
                        <span>{label}</span>
                        <b>
                          {lang === 'bn'
                            ? 'তারিখ ও কোটেশন অনুযায়ী যাচাই হবে'
                            : 'Date-specific quote required'}
                        </b>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="proposal-section">
                  <h3>3. Day-wise itinerary</h3>
                  <div className="proposal-days">
                    {Array.from({ length: trip.days }, (_, i) => (
                      <div className="proposal-day" key={i}>
                        <b>Day {i + 1}</b>
                        <div>
                          <strong>
                            {i === 0
                              ? 'Arrival, check-in and local orientation'
                              : i === trip.days - 1
                                ? 'Check-out and return journey'
                                : 'Destination sightseeing, meals and rest'}
                          </strong>
                          <p>
                            {lang === 'bn'
                              ? 'নির্দিষ্ট দর্শনীয় স্থান, দূরত্ব, যাত্রার সময় ও খোলার সময় নির্ভরযোগ্য উৎস থেকে যাচাই করে যোগ করা হবে।'
                              : 'Attractions, distances, travel times and opening hours will be added after checking reliable destination sources.'}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="proposal-section">
                  <h3>
                    {lang === 'bn'
                      ? 'প্রতিদিনের দর্শন ও যাতায়াত পরিকল্পনা'
                      : 'Day-by-day sightseeing and local transport'}
                  </h3>
                  <p className="proposal-muted">
                    {lang === 'bn'
                      ? 'এটি একটি প্রাথমিক রুট সাজেশন। প্রতিটি দিনের জায়গা, দূরত্ব, ট্রাফিক ও খোলার সময় Maps ও স্থানীয় কর্তৃপক্ষের কাছে যাচাই করুন।'
                      : 'This is a starter route, not a confirmed tour schedule. Check each stop, road distance, traffic and opening hours on Maps and with local operators.'}
                  </p>
                  <div className="proposal-days">
                    {Array.from({ length: trip.days }, (_, i) => {
                      const themes = [
                        [
                          'Arrival, hotel check-in and nearby market',
                          'পৌঁছন, হোটেলে চেক-ইন ও কাছের বাজার',
                        ],
                        [
                          'Main landmark and top-rated sights',
                          'প্রধান দর্শনীয় স্থান ও জনপ্রিয় আকর্ষণ',
                        ],
                        [
                          'Culture, heritage and local food',
                          'সংস্কৃতি, ঐতিহ্য ও স্থানীয় খাবার',
                        ],
                        [
                          'Nature, viewpoint or day excursion',
                          'প্রকৃতি, ভিউপয়েন্ট বা একদিনের ভ্রমণ',
                        ],
                        [
                          'Flexible local exploration and shopping',
                          'নিজের মতো ঘোরা ও কেনাকাটা',
                        ],
                      ]
                      const item =
                        i === 0
                          ? themes[0]
                          : i === trip.days - 1
                            ? [
                                'Check-out and return / onward journey',
                                'হোটেল ছাড়ুন ও ফেরার / পরবর্তী যাত্রা',
                              ]
                            : themes[1 + ((i - 1) % 4)]
                      const q = encodeURIComponent(
                        trip.destination +
                          ' ' +
                          (i === 0
                            ? 'hotel nearby market'
                            : i === trip.days - 1
                              ? 'attractions route back to ' + trip.origin
                              : item[0]),
                      )
                      return (
                        <div className="proposal-day" key={i}>
                          <b>Day {i + 1}</b>
                          <div>
                            <strong>{lang === 'bn' ? item[1] : item[0]}</strong>
                            <p>
                              {lang === 'bn'
                                ? 'এই দিনের কাছাকাছি দর্শনীয় স্থান, যাত্রাপথ ও সময় দেখতে Maps খুলুন।'
                                : 'Open the map to choose nearby sights, arrange the route and check current journey times.'}{' '}
                              <a
                                href={`https://www.google.com/maps/search/?api=1&query=${q}`}
                                target="_blank"
                                rel="noreferrer"
                              >
                                {lang === 'bn'
                                  ? 'এই দিনের জায়গা দেখুন ↗'
                                  : 'Explore this day on Maps ↗'}
                              </a>
                            </p>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
                <div className="proposal-section">
                  <h3>
                    {lang === 'bn'
                      ? 'কাছাকাছি হোটেল, ক্যাব ও গাড়ি'
                      : 'Nearby hotels, cabs and car hire'}
                  </h3>
                  <div className="proposal-guide">
                    <p>
                      <a
                        href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent('hotels near ' + trip.destination)}`}
                        target="_blank"
                        rel="noreferrer"
                      >
                        {lang === 'bn'
                          ? 'গন্তব্যের কাছাকাছি হোটেল ও হোমস্টে দেখুন ↗'
                          : 'Find nearby hotels and homestays ↗'}
                      </a>
                    </p>
                    <p>
                      <a
                        href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent('taxi cab car rental near ' + trip.destination)}`}
                        target="_blank"
                        rel="noreferrer"
                      >
                        {lang === 'bn'
                          ? 'কাছাকাছি ক্যাব, ট্যাক্সি ও গাড়ি ভাড়া দেখুন ↗'
                          : 'Find nearby cabs, taxis and car rentals ↗'}
                      </a>
                    </p>
                    <p>
                      <a
                        href={`https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(trip.origin)}&destination=${encodeURIComponent(trip.destination)}&travelmode=driving`}
                        target="_blank"
                        rel="noreferrer"
                      >
                        {lang === 'bn'
                          ? 'যাত্রার গাড়ির রুট ও ড্রাইভিং সময় দেখুন ↗'
                          : 'Check driving route and travel time ↗'}
                      </a>
                    </p>
                    <p>
                      <a
                        href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent('sightseeing tour operator ' + trip.destination)}`}
                        target="_blank"
                        rel="noreferrer"
                      >
                        {lang === 'bn'
                          ? 'স্থানীয় Sightseeing গাড়ি ও ট্যুর অপারেটর দেখুন ↗'
                          : 'Find local sightseeing vehicles and tour operators ↗'}
                      </a>
                    </p>
                  </div>
                  <p className="proposal-muted">
                    {lang === 'bn'
                      ? 'এগুলি Maps-এর লাইভ সার্চ লিংক, যাচাইকৃত বুকিং নয়। হোটেলের দূরত্ব, রেটিং, খালি রুম, ক্যাবের ভাড়া, ড্রাইভারের নম্বর ও পারমিট সরাসরি যাচাই করে নেবেন।'
                      : 'These are live Maps search links, not verified bookings. Confirm hotel distance, rating, room availability, cab fare, driver contact and permits directly before paying.'}
                  </p>
                </div>
                <div className="proposal-section">
                  <h3>4. Attractions and unique experiences</h3>
                  {destinationGuides[canonicalDestination] ? (
                    <div className="proposal-guide">
                      <p>
                        <b>Attractions:</b>{' '}
                        {destinationGuides[canonicalDestination].attractions}
                      </p>
                      <p>
                        <b>Unique experiences:</b>{' '}
                        {destinationGuides[canonicalDestination].experience}
                      </p>
                    </div>
                  ) : travelGuide ? (
                    <div className="proposal-guide">
                      <p>{travelGuide.extract}</p>
                      <p>
                        <a
                          href={travelGuide.url}
                          target="_blank"
                          rel="noreferrer"
                        >
                          Travel guide source: {travelGuide.title} ↗
                        </a>
                      </p>
                    </div>
                  ) : (
                    <p className="proposal-muted">
                      {guideStatus === 'loading'
                        ? 'Searching a public travel guide…'
                        : 'No travel guide result found for this destination.'}
                    </p>
                  )}
                  {research && (
                    <p className="proposal-muted">
                      <a href={research.url} target="_blank" rel="noreferrer">
                        General destination background ↗
                      </a>
                    </p>
                  )}
                </div>
                <div className="proposal-section">
                  <h3>5. History, culture and local food</h3>
                  {destinationGuides[canonicalDestination] ? (
                    <div className="proposal-guide">
                      <p>
                        <b>History:</b>{' '}
                        {destinationGuides[canonicalDestination].history}
                      </p>
                      <p>
                        <b>Culture:</b>{' '}
                        {destinationGuides[canonicalDestination].culture}
                      </p>
                      <p>
                        <b>Local food:</b>{' '}
                        {destinationGuides[canonicalDestination].food}
                      </p>
                    </div>
                  ) : (
                    <div className="proposal-guide">
                      {research && (
                        <p>
                          <b>Background:</b> {research.extract}
                        </p>
                      )}
                      {travelGuide && (
                        <p>
                          <b>Travel, culture and local experiences:</b>{' '}
                          {travelGuide.extract}
                        </p>
                      )}
                      <p className="proposal-muted">
                        These are sourced public summaries, not independently
                        verified local advice. Check local official sources for
                        cultural etiquette, food recommendations and current
                        visitor rules.
                      </p>
                      {research && (
                        <p>
                          <a
                            href={research.url}
                            target="_blank"
                            rel="noreferrer"
                          >
                            Background source ↗
                          </a>
                        </p>
                      )}
                      {travelGuide && (
                        <p>
                          <a
                            href={travelGuide.url}
                            target="_blank"
                            rel="noreferrer"
                          >
                            Travel guide source ↗
                          </a>
                        </p>
                      )}
                      {!research && !travelGuide && (
                        <p>
                          {researchStatus === 'loading' ||
                          guideStatus === 'loading'
                            ? 'Researching destination sources…'
                            : 'No reliable source was found for this destination.'}
                        </p>
                      )}
                    </div>
                  )}
                </div>
                <div className="proposal-section">
                  <h3>Weather, map and route</h3>
                  {weather ? (
                    <div className="proposal-guide">
                      <p>
                        <b>7-day forecast for {weather.place}</b>
                      </p>
                      <div className="proposal-costs">
                        {weather.daily.time.map((day, i) => (
                          <div key={day}>
                            <span>
                              {new Date(day + 'T00:00:00').toLocaleDateString(
                                lang === 'bn'
                                  ? 'bn-IN'
                                  : lang === 'hi'
                                    ? 'hi-IN'
                                    : 'en-IN',
                                {
                                  weekday: 'short',
                                  day: 'numeric',
                                  month: 'short',
                                },
                              )}
                            </span>
                            <b>
                              {weather.daily.temperature_2m_min[i]}°–
                              {weather.daily.temperature_2m_max[i]}°C · Rain
                              chance{' '}
                              {weather.daily.precipitation_probability_max?.[
                                i
                              ] ?? '—'}
                              %
                            </b>
                          </div>
                        ))}
                      </div>
                      <p className="proposal-muted">
                        Forecasts are available only for the next 7 days;
                        longer-range trip dates are not forecast here. Weather
                        by{' '}
                        <a
                          href="https://open-meteo.com/"
                          target="_blank"
                          rel="noreferrer"
                        >
                          Open-Meteo ↗
                        </a>
                        .
                      </p>
                    </div>
                  ) : (
                    <p className="proposal-muted">
                      {weatherStatus === 'loading'
                        ? 'Finding destination and checking forecast…'
                        : 'Weather forecast is unavailable for this destination right now.'}
                    </p>
                  )}
                  {coordinates && (
                    <div className="proposal-guide">
                      <p>
                        <b>
                          Map: {coordinates.name}
                          {coordinates.country
                            ? ', ' + coordinates.country
                            : ''}
                        </b>
                      </p>
                      <iframe
                        title="Destination map"
                        loading="lazy"
                        width="100%"
                        height="260"
                        style={{ border: 0, borderRadius: 12 }}
                        src={`https://www.openstreetmap.org/export/embed.html?bbox=${coordinates.lon - 0.08}%2C${coordinates.lat - 0.06}%2C${coordinates.lon + 0.08}%2C${coordinates.lat + 0.06}&layer=mapnik&marker=${coordinates.lat}%2C${coordinates.lon}`}
                      ></iframe>
                      <p>
                        <a
                          href={`https://www.openstreetmap.org/?mlat=${coordinates.lat}&mlon=${coordinates.lon}#map=12/${coordinates.lat}/${coordinates.lon}`}
                          target="_blank"
                          rel="noreferrer"
                        >
                          Open full map ↗
                        </a>{' '}
                        · Map data ©{' '}
                        <a
                          href="https://www.openstreetmap.org/copyright"
                          target="_blank"
                          rel="noreferrer"
                        >
                          OpenStreetMap contributors
                        </a>
                      </p>
                    </div>
                  )}
                  <p className="proposal-muted">
                    Route and driving directions:{' '}
                    <a
                      href={`https://www.google.com/maps/dir/${encodeURIComponent(trip.origin)}/${encodeURIComponent(trip.destination)}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Open route from {trip.origin} to {trip.destination} ↗
                    </a>
                    . Distances and travel times depend on the selected mode and
                    live road conditions; confirm on the map before travel.
                  </p>
                </div>
                <div className="proposal-section">
                  <h3>6. Hotels, transport and contacts</h3>
                  <p className="proposal-muted">
                    Live prices and availability are not supplied by the free
                    background source. Open date-specific searches below and
                    verify the final quote directly with the provider before
                    booking.
                  </p>
                  <div className="proposal-guide">
                    <p>
                      <a
                        href={`https://www.google.com/search?q=${encodeURIComponent(trip.destination + ' official tourism website attractions opening hours')}`}
                        target="_blank"
                        rel="noreferrer"
                      >
                        Official tourism, attractions and opening hours search ↗
                      </a>
                    </p>
                    <p>
                      <a
                        href={`https://www.google.com/search?q=${encodeURIComponent(trip.origin + ' to ' + trip.destination + ' train flight bus fare ' + (trip.startDate || 'travel date'))}`}
                        target="_blank"
                        rel="noreferrer"
                      >
                        Transport fares and schedules search ↗
                      </a>
                    </p>
                    <p>
                      <a
                        href={`https://www.google.com/search?q=${encodeURIComponent(trip.destination + ' hotels homestays prices ' + (trip.startDate || 'travel date') + ' reviews')}`}
                        target="_blank"
                        rel="noreferrer"
                      >
                        Hotels and homestays search ↗
                      </a>
                    </p>
                    <p>
                      <a
                        href={`https://www.google.com/search?q=${encodeURIComponent(trip.destination + ' local taxi sightseeing cab rates')}`}
                        target="_blank"
                        rel="noreferrer"
                      >
                        Local taxi and sightseeing rates search ↗
                      </a>
                    </p>
                    <p>
                      <a
                        href={`https://www.google.com/search?q=${encodeURIComponent(trip.destination + ' local food culture history')}`}
                        target="_blank"
                        rel="noreferrer"
                      >
                        Local culture and food research ↗
                      </a>
                    </p>
                  </div>
                  <p className="proposal-muted">
                    Search links open external websites. Search-result prices,
                    phone numbers and availability must be checked on the
                    provider's own page; they are not automatically verified or
                    booked by this app.
                  </p>
                </div>
                <div className="proposal-section">
                  <h3>7. Budget assessment and booking checklist</h3>
                  <div className="proposal-facts">
                    <span>
                      <b>Budget per traveller</b>
                      {currency.format(perPersonBudget)}
                    </span>
                    <span>
                      <b>Average budget per day</b>
                      {currency.format(perDayBudget)}
                    </span>
                    <span>
                      <b>Suggested emergency reserve (10%)</b>
                      {currency.format(reserveBudget)}
                    </span>
                    <span>
                      <b>Core trip spending limit</b>
                      {currency.format(usableBudget)}
                    </span>
                  </div>
                  <p className="proposal-muted">
                    Your total budget is a hard ceiling, not a spending target.
                    Keep the reserve aside first; plan transport, stay, food and
                    activities within the remaining amount. A confirmed surplus
                    or shortfall cannot be calculated until date-specific
                    transport fares and accommodation/local-transport quotes are
                    researched. Do not book based on these planning limits
                    alone.
                  </p>
                  <p className="proposal-muted">
                    Before booking: confirm travel date and live fares, obtain
                    written hotel quotes including taxes, verify transfer rates
                    and luggage terms, check attraction opening days/permits,
                    and retain the emergency reserve.
                  </p>
                </div>
              </div>
            )}
            <div className="modal-actions">
              <button
                className="button button-outline"
                onClick={() => setShowPlan(false)}
              >
                {t.edit}
              </button>
              <button
                className="button button-primary"
                onClick={() => setShowPlan(false)}
              >
                {t.close}
                <Check size={16} />
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  )
}

export default App
