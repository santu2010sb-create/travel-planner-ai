import { useEffect, useState, type FormEvent } from 'react'
import { createPortal } from 'react-dom'
import { Bot, FileDown, Send, Sparkles } from 'lucide-react'
import { TRAVEL_API_URL } from './config'
import type { CostEstimate } from './lib/costEngine'

type ChatMessage = {
  role: 'user' | 'assistant'
  content: string
  sources?: { title: string; url: string }[]
  tripSnapshot?: Omit<Props, 'lang' | 'initialPrompt' | 'promptRevision'>
}

function renderInlineMarkdown(text: string) {
  return text
    .split(/(\*\*[^*]+\*\*|\*[^*]+\*|\x60[^\x60]+\x60)/g)
    .map((part, index) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={index}>{part.slice(2, -2)}</strong>
      }
      if (part.startsWith('*') && part.endsWith('*')) {
        return <em key={index}>{part.slice(1, -1)}</em>
      }
      if (part.startsWith('`') && part.endsWith('`')) {
        return <code key={index}>{part.slice(1, -1)}</code>
      }
      return part
    })
}

function MarkdownMessage({ content }: { content: string }) {
  const lines = content.replace(/\r/g, '').split('\n')
  const blocks: Array<{
    type: 'paragraph' | 'heading' | 'list' | 'rule'
    level?: number
    items?: string[]
    text?: string
  }> = []
  let paragraph: string[] = []
  let list: string[] = []

  const flushParagraph = () => {
    if (paragraph.length) {
      blocks.push({ type: 'paragraph', text: paragraph.join(' ') })
      paragraph = []
    }
  }
  const flushList = () => {
    if (list.length) {
      blocks.push({ type: 'list', items: list })
      list = []
    }
  }

  lines.forEach((rawLine) => {
    const line = rawLine.trim()
    if (!line) {
      flushParagraph()
      flushList()
      return
    }
    if (/^([-*_])\1{2,}$/.test(line)) {
      flushParagraph()
      flushList()
      blocks.push({ type: 'rule' })
      return
    }
    const heading = line.match(/^(#{1,4})\s+(.+)$/)
    if (heading) {
      flushParagraph()
      flushList()
      blocks.push({
        type: 'heading',
        level: heading[1].length,
        text: heading[2],
      })
      return
    }
    if (/^([-*+]\s+|\d+[.)]\s+)/.test(line)) {
      flushParagraph()
      list.push(line.replace(/^([-*+]\s+|\d+[.)]\s+)/, ''))
      return
    }
    flushList()
    paragraph.push(line)
  })
  flushParagraph()
  flushList()

  return (
    <div className="travel-chat-markdown">
      {blocks.map((block, index) => {
        if (block.type === 'rule') return <hr key={index} />
        if (block.type === 'heading') {
          const headingText = renderInlineMarkdown(block.text || '')
          if (block.level === 1) return <h4 key={index}>{headingText}</h4>
          if (block.level === 2) return <h5 key={index}>{headingText}</h5>
          return <h6 key={index}>{headingText}</h6>
        }
        if (block.type === 'list') {
          return (
            <ul key={index}>
              {block.items?.map((item, itemIndex) => (
                <li key={itemIndex}>{renderInlineMarkdown(item)}</li>
              ))}
            </ul>
          )
        }
        return <p key={index}>{renderInlineMarkdown(block.text || '')}</p>
      })}
    </div>
  )
}

type TravelApiResponse = {
  answer?: string
  sources?: { title: string; url: string }[]
  error?: string
  message?: string
}

function requestTravelPlan(
  payload: Record<string, unknown>,
): Promise<TravelApiResponse> {
  return new Promise((resolve, reject) => {
    const callbackName = `__travelPlannerCallback_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`
    const script = document.createElement('script')
    const cleanup = () => {
      delete (window as unknown as Record<string, unknown>)[callbackName]
      script.remove()
    }
    const timer = window.setTimeout(() => {
      cleanup()
      reject(
        new Error(
          'The travel service took too long to respond. Please try again.',
        ),
      )
    }, 60000)
    ;(window as unknown as Record<string, unknown>)[callbackName] = (
      data: TravelApiResponse,
    ) => {
      window.clearTimeout(timer)
      cleanup()
      resolve(data)
    }
    const query = new URLSearchParams({
      callback: callbackName,
      payload: JSON.stringify(payload),
    })
    const url = `${TRAVEL_API_URL}?${query.toString()}`
    if (url.length > 7500) {
      window.clearTimeout(timer)
      cleanup()
      reject(
        new Error(
          'Your request is too long. Please shorten the message and try again.',
        ),
      )
      return
    }
    script.src = url
    script.async = true
    script.onerror = () => {
      window.clearTimeout(timer)
      cleanup()
      reject(
        new Error('Could not connect to the travel service. Please try again.'),
      )
    }
    document.head.appendChild(script)
  })
}

type PdfPhoto = { src: string; alt: string; caption: string }

const destinationPdfPhotos: Record<string, PdfPhoto[]> = {
  goa: [
    {
      src: 'photo-1512343879784-a960bf40e7f2',
      alt: 'Goa coastline and palm-lined beach',
      caption: 'Goa coastal scenery · illustrative image',
    },
    {
      src: 'photo-1519046904884-53103b34b206',
      alt: 'Sandy tropical beach',
      caption: 'Beach inspiration · illustrative image',
    },
    {
      src: 'photo-1500375592092-40eb2168fd21',
      alt: 'Ocean waves and shoreline',
      caption: 'Arabian Sea coast inspiration · illustrative image',
    },
  ],
  digha: [
    {
      src: 'photo-1500375592092-40eb2168fd21',
      alt: 'Coastal waves and shoreline',
      caption: 'Coastal scenery',
    },
    {
      src: 'photo-1507525428034-b723cf961d3e',
      alt: 'Wide sandy beach',
      caption: 'Beach inspiration',
    },
    {
      src: 'photo-1518837695005-2083093ee35b',
      alt: 'Ocean waves along a shore',
      caption: 'Bay of Bengal coast inspiration',
    },
  ],
  puri: [
    {
      src: 'photo-1507525428034-b723cf961d3e',
      alt: 'Sandy coastline',
      caption: 'Puri coast inspiration',
    },
    {
      src: 'photo-1500375592092-40eb2168fd21',
      alt: 'Ocean waves and shore',
      caption: 'Coastal scenery',
    },
    {
      src: 'photo-1518837695005-2083093ee35b',
      alt: 'Ocean surf',
      caption: 'Seaside views',
    },
  ],
  darjeeling: [
    {
      src: 'photo-1544735716-392fe2489ffa',
      alt: 'Himalayan mountain landscape',
      caption: 'Himalayan scenery',
    },
    {
      src: 'photo-1519681393784-d120267933ba',
      alt: 'Snow-capped mountain peaks',
      caption: 'Mountain panoramas',
    },
    {
      src: 'photo-1470770841072-f978cf4d019e',
      alt: 'Mountain lake landscape',
      caption: 'Hill country views',
    },
  ],
  kalimpong: [
    {
      src: 'photo-1519681393784-d120267933ba',
      alt: 'Eastern Himalayan mountain landscape',
      caption: 'Himalayan scenery',
    },
    {
      src: 'photo-1544735716-392fe2489ffa',
      alt: 'Mountain valley landscape',
      caption: 'Mountain panoramas',
    },
    {
      src: 'photo-1470770841072-f978cf4d019e',
      alt: 'Mountain lake landscape',
      caption: 'Hill country views',
    },
  ],
  gangtok: [
    {
      src: 'photo-1544735716-392fe2489ffa',
      alt: 'Sikkim Himalayan mountain scenery',
      caption: 'Sikkim mountain landscape',
    },
    {
      src: 'photo-1464822759023-fed622ff2c3b',
      alt: 'High Himalayan peaks',
      caption: 'Himalayan panoramas',
    },
    {
      src: 'photo-1519681393784-d120267933ba',
      alt: 'Snow-capped mountain peaks',
      caption: 'Mountain views',
    },
  ],
  sundarbans: [
    {
      src: 'photo-1516026672322-bc52d61a55d5',
      alt: 'Mangrove forest landscape',
      caption: 'Mangrove forest inspiration',
    },
    {
      src: 'photo-1473448912268-2022ce9509d8',
      alt: 'Dense green forest',
      caption: 'Forest waterways',
    },
    {
      src: 'photo-1500530855697-b586d89ba3ee',
      alt: 'River landscape',
      caption: 'Delta scenery',
    },
  ],
  kashmir: [
    {
      src: 'photo-1595815771614-ade9d652a65d',
      alt: 'Kashmir valley and lake scenery',
      caption: 'Kashmir Valley',
    },
    {
      src: 'photo-1470770841072-f978cf4d019e',
      alt: 'Mountain lake landscape',
      caption: 'Alpine lake views',
    },
    {
      src: 'photo-1464822759023-fed622ff2c3b',
      alt: 'Mountain range',
      caption: 'Himalayan scenery',
    },
  ],
  shillong: [
    {
      src: 'photo-1623059508780-5b9a9b1b5f6d',
      alt: 'Meghalaya green hill landscape',
      caption: 'Shillong and Meghalaya scenery',
    },
    {
      src: 'photo-1470770841072-f978cf4d019e',
      alt: 'Green mountain landscape',
      caption: 'Hill country views',
    },
    {
      src: 'photo-1500530855697-b586d89ba3ee',
      alt: 'River and green landscape',
      caption: 'Northeast nature inspiration',
    },
  ],
  varanasi: [
    {
      src: 'photo-1561361513-2d000a50f0dc',
      alt: 'Varanasi riverfront architecture',
      caption: 'Ganga riverfront inspiration',
    },
    {
      src: 'photo-1518005020951-eccb494ad742',
      alt: 'Historic Indian architecture',
      caption: 'Heritage architecture',
    },
    {
      src: 'photo-1548013146-72479768bada',
      alt: 'Indian heritage monument',
      caption: 'Cultural heritage',
    },
  ],
  shimla: [
    {
      src: 'photo-1597074866923-dc0589150358',
      alt: 'Shimla hill town landscape',
      caption: 'Himachal hill-town scenery',
    },
    {
      src: 'photo-1519681393784-d120267933ba',
      alt: 'Snow-covered mountain peaks',
      caption: 'Mountain panoramas',
    },
    {
      src: 'photo-1470770841072-f978cf4d019e',
      alt: 'Mountain lake landscape',
      caption: 'Himalayan views',
    },
  ],
  manali: [
    {
      src: 'photo-1626621341517-bbf3d9990a23',
      alt: 'Manali mountain valley',
      caption: 'Kullu Valley scenery',
    },
    {
      src: 'photo-1464822759023-fed622ff2c3b',
      alt: 'Himalayan mountain range',
      caption: 'High mountain landscape',
    },
    {
      src: 'photo-1519681393784-d120267933ba',
      alt: 'Snow-capped mountain peaks',
      caption: 'Himalayan panoramas',
    },
  ],
  andaman: [
    {
      src: 'photo-1500375592092-40eb2168fd21',
      alt: 'Tropical island beach',
      caption: 'Island coastline',
    },
    {
      src: 'photo-1507525428034-b723cf961d3e',
      alt: 'Turquoise sea and sandy beach',
      caption: 'Bay of Bengal beach',
    },
    {
      src: 'photo-1518837695005-2083093ee35b',
      alt: 'Ocean waves',
      caption: 'Island seascape',
    },
  ],
  'shantiniketan / bolpur': [
    {
      src: 'https://commons.wikimedia.org/wiki/Special:FilePath/INSIDE%20VIEW%20UPASANA%20GRIHA%20SANTINIKETAN%20VISVA%20BHARATI.jpg',
      alt: 'Upasana Griha at Santiniketan',
      caption: 'Upasana Griha, Santiniketan',
    },
    {
      src: 'https://commons.wikimedia.org/wiki/Special:FilePath/Sonajhuri_Haat.jpg',
      alt: 'Sonajhuri Haat in Santiniketan',
      caption: 'Sonajhuri Haat',
    },
    {
      src: 'https://commons.wikimedia.org/wiki/Special:FilePath/Visva-Bharati_University_Santiniketan.jpg',
      alt: 'Visva-Bharati campus',
      caption: 'Visva-Bharati, Santiniketan',
    },
  ],
  bishnupur: [
    {
      src: 'https://commons.wikimedia.org/wiki/Special:FilePath/Jore%20Bangla%20Temple.Bishnupur.jpg',
      alt: 'Jor Bangla terracotta temple in Bishnupur',
      caption: 'Jor Bangla Temple',
    },
    {
      src: 'https://commons.wikimedia.org/wiki/Special:FilePath/Rasmancha_Bishnupur.jpg',
      alt: 'Rasmancha temple in Bishnupur',
      caption: 'Rasmancha',
    },
    {
      src: 'https://commons.wikimedia.org/wiki/Special:FilePath/Madan_Mohan_Temple_Bishnupur.jpg',
      alt: 'Madan Mohan Temple in Bishnupur',
      caption: 'Madan Mohan Temple',
    },
  ],
  'dooars (lataguri)': [
    {
      src: 'https://commons.wikimedia.org/wiki/Special:FilePath/Gorumara%20National%20Park%20-%20Lataguri%20-%20Jalpaiguri%2020211218%20130411.jpg',
      alt: 'Gorumara National Park in the Dooars',
      caption: 'Gorumara National Park',
    },
    {
      src: 'https://commons.wikimedia.org/wiki/Special:FilePath/Jaldapara_National_Park.jpg',
      alt: 'Jaldapara forest landscape',
      caption: 'Jaldapara National Park',
    },
    {
      src: 'https://commons.wikimedia.org/wiki/Special:FilePath/Dooars_tea_garden.jpg',
      alt: 'Tea garden landscape in the Dooars',
      caption: 'Dooars tea gardens',
    },
  ],
  murshidabad: [
    {
      src: 'https://commons.wikimedia.org/wiki/Special:FilePath/Hazarduari_Palace_Murshidabad.jpg',
      alt: 'Hazarduari Palace in Murshidabad',
      caption: 'Hazarduari Palace',
    },
    {
      src: 'https://commons.wikimedia.org/wiki/Special:FilePath/Katra_Mosque_Murshidabad.jpg',
      alt: 'Katra Mosque in Murshidabad',
      caption: 'Katra Mosque',
    },
    {
      src: 'https://commons.wikimedia.org/wiki/Special:FilePath/Nizamat_Imambara_Murshidabad.jpg',
      alt: 'Nizamat Imambara in Murshidabad',
      caption: 'Nizamat Imambara',
    },
  ],
  'mayapur / nabadwip': [
    {
      src: 'https://commons.wikimedia.org/wiki/Special:FilePath/ISKCON_Mayapur.jpg',
      alt: 'ISKCON temple complex in Mayapur',
      caption: 'ISKCON Mayapur',
    },
    {
      src: 'https://commons.wikimedia.org/wiki/Special:FilePath/Mayapur_Chandrodaya_Temple.jpg',
      alt: 'Chandrodaya Temple in Mayapur',
      caption: 'Chandrodaya Temple',
    },
    {
      src: 'https://commons.wikimedia.org/wiki/Special:FilePath/Nabadwip_Ganga_ghat.jpg',
      alt: 'Ganga riverfront at Nabadwip',
      caption: 'Nabadwip riverfront',
    },
  ],
  'cooch behar': [
    {
      src: 'https://commons.wikimedia.org/wiki/Special:FilePath/COOCH%20BEHAR%20PALACE.jpg',
      alt: 'Cooch Behar Palace',
      caption: 'Cooch Behar Palace',
    },
    {
      src: 'https://commons.wikimedia.org/wiki/Special:FilePath/Madan_Mohan_Temple_Cooch_Behar.jpg',
      alt: 'Madan Mohan Temple in Cooch Behar',
      caption: 'Madan Mohan Temple',
    },
    {
      src: 'https://commons.wikimedia.org/wiki/Special:FilePath/Sagar_Dighi_Cooch_Behar.jpg',
      alt: 'Sagar Dighi in Cooch Behar',
      caption: 'Sagar Dighi',
    },
  ],
  'purulia / ayodhya hills': [
    {
      src: 'https://commons.wikimedia.org/wiki/Special:FilePath/Ayodha%20Hills.jpg',
      alt: 'Ayodhya Hills in Purulia',
      caption: 'Ayodhya Hills',
    },
    {
      src: 'https://commons.wikimedia.org/wiki/Special:FilePath/Bamni_Falls_Purulia.jpg',
      alt: 'Bamni Falls in Purulia',
      caption: 'Bamni Falls',
    },
    {
      src: 'https://commons.wikimedia.org/wiki/Special:FilePath/Turga_Falls_Purulia.jpg',
      alt: 'Turga Falls in Purulia',
      caption: 'Turga Falls',
    },
  ],
  mukutmanipur: [
    {
      src: 'https://commons.wikimedia.org/wiki/Special:FilePath/Mukutmanipur%20dam.jpg',
      alt: 'Mukutmanipur Dam and reservoir',
      caption: 'Mukutmanipur Dam',
    },
    {
      src: 'https://commons.wikimedia.org/wiki/Special:FilePath/Kangsabati_Dam_Mukutmanipur.jpg',
      alt: 'Kangsabati reservoir at Mukutmanipur',
      caption: 'Kangsabati reservoir',
    },
    {
      src: 'https://commons.wikimedia.org/wiki/Special:FilePath/Mukutmanipur_Lake.jpg',
      alt: 'Lake landscape at Mukutmanipur',
      caption: 'Mukutmanipur reservoir',
    },
  ],
  jhargram: [
    {
      src: 'https://commons.wikimedia.org/wiki/Special:FilePath/Jhargram%20Palace.jpg',
      alt: 'Jhargram Palace',
      caption: 'Jhargram Palace',
    },
    {
      src: 'https://commons.wikimedia.org/wiki/Special:FilePath/Kanak_Durga_Temple_Jhargram.jpg',
      alt: 'Kanak Durga Temple near Jhargram',
      caption: 'Kanak Durga Temple',
    },
    {
      src: 'https://commons.wikimedia.org/wiki/Special:FilePath/Jhargram_forest.jpg',
      alt: 'Forest landscape near Jhargram',
      caption: 'Jhargram forest',
    },
  ],
  bakkhali: [
    {
      src: 'https://commons.wikimedia.org/wiki/Special:FilePath/Bakkhali_Beach.jpg',
      alt: 'Bakkhali Beach in West Bengal',
      caption: 'Bakkhali Beach',
    },
    {
      src: 'https://commons.wikimedia.org/wiki/Special:FilePath/Frasergunj_beach.jpg',
      alt: 'Frasergunj coast near Bakkhali',
      caption: 'Frasergunj coast',
    },
    {
      src: 'https://commons.wikimedia.org/wiki/Special:FilePath/Henry_Island_West_Bengal.jpg',
      alt: 'Henry Island near Bakkhali',
      caption: 'Henry Island',
    },
  ],
}

const fallbackPdfPhotos: PdfPhoto[] = [
  {
    src: 'photo-1470770841072-f978cf4d019e',
    alt: 'Scenic travel landscape',
    caption: 'Destination inspiration',
  },
  {
    src: 'photo-1500530855697-b586d89ba3ee',
    alt: 'Scenic open landscape',
    caption: 'Explore at your pace',
  },
  {
    src: 'photo-1464822759023-fed622ff2c3b',
    alt: 'Mountain landscape',
    caption: 'Scenic highlights',
  },
]

function photoUrl(photoId: string, width: number) {
  return `https://images.unsplash.com/${photoId}?auto=format&fit=crop&w=${width}&q=85`
}

type TravelResourceLink = {
  category: string
  title: string
  url: string
  note: string
}

function getTravelResourceLinks(destination: string): TravelResourceLink[] {
  const place = encodeURIComponent(destination.trim())
  const mapsSearch = (query: string) =>
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query + ' in ' + destination)}`

  if (/^goa$/i.test(destination.trim())) {
    return [
      {
        category: 'Official destination information',
        title: 'Goa Tourism — official visitor information',
        url: 'https://goa-tourism.com/',
        note: 'Check current visitor guidance, attractions, seasonal information and official advisories.',
      },
      {
        category: 'Hotels',
        title: 'GTDC accommodation and activities portal',
        url: 'https://bookings.goa-tourism.com/',
        note: 'Government tourism corporation portal; confirm the exact property, inclusions, taxes and cancellation terms.',
      },
      {
        category: 'Hotels',
        title: 'Compare hotels in Goa on Booking.com',
        url: 'https://www.booking.com/searchresults.html?ss=Goa%2C%20India',
        note: 'Compare recent reviews, location, taxes and cancellation terms before paying.',
      },
      {
        category: 'Local transport',
        title: 'GoaMiles — local taxi information and booking',
        url: 'https://www.goamiles.com/',
        note: 'Check current service area, fare estimate, vehicle class and booking confirmation in the official service.',
      },
      {
        category: 'Local sightseeing',
        title: 'GTDC official tours',
        url: 'https://goa-tourism.com/booking-type/tours/',
        note: 'Check current tour routes, operating days, departure point and availability before booking.',
      },
      {
        category: 'Local sightseeing',
        title: 'Find local sightseeing operators in Goa',
        url: mapsSearch('registered local sightseeing tour operators'),
        note: 'Verify current tourism registration, recent reviews, inclusions, guide credentials and pickup arrangements.',
      },
      {
        category: 'Intercity transport',
        title: 'IRCTC train booking',
        url: 'https://www.irctc.co.in/nget/train-search',
        note: 'Official railway booking portal; compare arrival stations and onward transfer time.',
      },
      {
        category: 'Intercity transport',
        title: 'Search flights to Goa',
        url: 'https://www.google.com/travel/flights',
        note: 'Compare Dabolim (GOI) and Manohar International (GOX); verify airport, baggage, fare rules and onward transfer.',
      },
    ]
  }

  return [
    {
      category: 'Hotels',
      title: `Find hotels in ${destination}`,
      url: mapsSearch('hotels'),
      note: 'Compare location, recent reviews, amenities and cancellation terms.',
    },
    {
      category: 'Hotels',
      title: `Search stays on Booking.com`,
      url: `https://www.booking.com/searchresults.html?ss=${place}`,
      note: 'Check the final price, taxes and property policies before payment.',
    },
    {
      category: 'Intercity transport',
      title: 'IRCTC train booking',
      url: 'https://www.irctc.co.in/nget/train-search',
      note: 'Official railway booking portal; confirm route, date and seat availability.',
    },
    {
      category: 'Intercity transport',
      title: 'Search bus services on redBus',
      url: 'https://www.redbus.in/',
      note: 'Compare operators and verify boarding point, schedule and cancellation policy.',
    },
    {
      category: 'Local transport',
      title: `Find local car / taxi operators in ${destination}`,
      url: mapsSearch('car rental taxi operators'),
      note: 'Contact operators directly; verify vehicle, permit, insurance and written fare.',
    },
    {
      category: 'Local sightseeing',
      title: `Find sightseeing tour operators in ${destination}`,
      url: mapsSearch('local sightseeing tour operators'),
      note: 'Check recent reviews, inclusions, guide credentials and pickup arrangements.',
    },
  ]
}

type Props = {
  lang: 'en' | 'bn' | 'hi'
  initialPrompt?: string
  promptRevision?: number
  destination: string
  origin: string
  startDate: string
  days: number
  travellers: number
  adults: number
  children: number
  youngChildren: number
  seniors: number
  budget: number
  vehicle: 'sedan' | 'innova' | 'tempoTraveller'
  hotelCategory: 'budget' | 'standard' | 'premium'
  season:
    'offSeason' | 'normal' | 'summer' | 'puja' | 'christmasNewYear' | 'monsoon'
  travelMode: 'car-from-origin' | 'public-to-hub'
  style: string
  costEstimate: CostEstimate | null
}

const labels = {
  en: {
    title: 'Ask your AI travel planner',
    subtitle:
      'Research a destination and build two trip budgets through conversation.',
    placeholder:
      'Ask about attractions, local food, culture or your travel plan…',
    send: 'Send',
    welcome:
      'Hello! Tell me what kind of trip you want. I can research the destination and prepare a day-wise plan with Pocket Friendly and Luxury budget options.',
    setup:
      'The AI service is not connected yet. The secure free-tier backend must be deployed and its public endpoint added to src/config.ts. No API key belongs in this app.',
    error: 'The travel assistant could not respond. Please try again.',
    temporary:
      'The AI service is temporarily busy. Please wait a moment and try again.',
    researching: 'Researching your trip…',
    sources: 'Research sources',
    travelLinks: 'Useful booking & local contact links',
    linkDisclaimer:
      'These are search and booking portals, not verified endorsements. Confirm operator identity, current rates, availability and terms before paying.',
    online: 'TRAVEL INTELLIGENCE',
    quick: [
      'Plan a 3-day trip',
      'Local food to try',
      'Best places for families',
    ],
    character: 'characters',
    downloadPdf: 'Download beautiful trip PDF',
  },
  bn: {
    title: 'আপনার AI Travel Planner-কে জিজ্ঞাসা করুন',
    subtitle: 'কথোপকথনের মাধ্যমে গন্তব্য সম্পর্কে তথ্য ও দুটি ভ্রমণ বাজেট তৈরি করুন।',
    placeholder:
      'দর্শনীয় স্থান, স্থানীয় খাবার, সংস্কৃতি বা ভ্রমণ পরিকল্পনা সম্পর্কে লিখুন…',
    send: 'পাঠান',
    welcome:
      'নমস্কার! কী ধরনের ভ্রমণ চান বলুন। আমি গন্তব্য সম্পর্কে তথ্য খুঁজে দিনভিত্তিক পরিকল্পনা এবং Pocket Friendly ও Luxury—দুটি বাজেট সাজাতে সাহায্য করব।',
    setup:
      'AI পরিষেবা এখনও সংযুক্ত হয়নি। আগে নিরাপদ Free-tier backend deploy করে তার public endpoint src/config.ts-এ যোগ করতে হবে। API key এই অ্যাপে রাখা যাবে না।',
    error: 'Travel Assistant উত্তর দিতে পারেনি। আবার চেষ্টা করুন।',
    temporary:
      'AI পরিষেবায় এই মুহূর্তে অতিরিক্ত চাপ রয়েছে। একটু অপেক্ষা করে আবার চেষ্টা করুন।',
    researching: 'আপনার ভ্রমণের তথ্য খোঁজা হচ্ছে…',
    sources: 'তথ্যের উৎস',
    travelLinks: 'প্রয়োজনীয় বুকিং ও স্থানীয় যোগাযোগের লিংক',
    linkDisclaimer:
      'এগুলি অনুসন্ধান ও বুকিং পোর্টাল—যাচাইকৃত সুপারিশ নয়। টাকা দেওয়ার আগে অপারেটরের পরিচয়, বর্তমান ভাড়া, উপলভ্যতা ও শর্ত যাচাই করুন।',
    online: 'ভ্রমণ সহায়ক',
    quick: [
      '৩ দিনের ভ্রমণ পরিকল্পনা',
      'স্থানীয় খাবারের পরামর্শ',
      'পরিবারের জন্য সেরা জায়গা',
    ],
    character: 'অক্ষর',
    downloadPdf: 'ভ্রমণসূচির PDF ডাউনলোড',
  },
  hi: {
    title: 'अपने AI Travel Planner से पूछें',
    subtitle: 'बातचीत के जरिए गंतव्य की जानकारी और दो यात्रा बजट तैयार करें।',
    placeholder: 'दर्शनीय स्थल, स्थानीय भोजन, संस्कृति या यात्रा योजना के बारे में पूछें…',
    send: 'भेजें',
    welcome:
      'नमस्ते! बताइए आप कैसी यात्रा चाहते हैं। मैं गंतव्य की जानकारी खोजकर दिनवार योजना और Pocket Friendly तथा Luxury—दो बजट बनाने में मदद करूँगा।',
    setup:
      'AI सेवा अभी जुड़ी नहीं है। पहले सुरक्षित Free-tier backend deploy करके उसका public endpoint src/config.ts में जोड़ना होगा। API key इस ऐप में नहीं रखी जा सकती।',
    error: 'Travel Assistant जवाब नहीं दे पाया। कृपया फिर कोशिश करें।',
    temporary: 'AI सेवा अभी व्यस्त है। कृपया थोड़ी देर बाद फिर कोशिश करें।',
    researching: 'आपकी यात्रा की जानकारी खोजी जा रही है…',
    sources: 'जानकारी के स्रोत',
    travelLinks: 'बुकिंग और स्थानीय संपर्क लिंक',
    linkDisclaimer:
      'ये खोज और बुकिंग पोर्टल हैं, सत्यापित समर्थन नहीं। भुगतान से पहले ऑपरेटर, वर्तमान किराया, उपलब्धता और शर्तें जाँचें।',
    online: 'यात्रा सहायक',
    quick: ['3 दिन की यात्रा योजना', 'स्थानीय भोजन', 'परिवार के लिए अच्छी जगहें'],
    character: 'अक्षर',
    downloadPdf: 'यात्रा PDF डाउनलोड करें',
  },
}

export default function TravelChat({
  lang,
  initialPrompt = '',
  promptRevision = 0,
  destination,
  origin,
  startDate,
  days,
  travellers,
  adults,
  children,
  youngChildren,
  seniors,
  budget,
  vehicle,
  hotelCategory,
  season,
  travelMode,
  style,
  costEstimate,
}: Props) {
  const t = labels[lang]
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: 'assistant', content: t.welcome },
  ])
  const [draft, setDraft] = useState('')
  const [loading, setLoading] = useState(false)
  const [notice, setNotice] = useState('')

  useEffect(() => {
    if (promptRevision > 0 && initialPrompt.trim()) {
      setDraft(initialPrompt)
    }
  }, [initialPrompt, promptRevision])
  const latestPlan = [...messages]
    .reverse()
    .find((item) => item.role === 'assistant' && item.content !== t.welcome)
  // Keep the PDF tied to the exact trip inputs used for this AI response,
  // even if the traveller edits the planner form afterwards.
  const pdfTrip = latestPlan?.tripSnapshot ?? {
    destination,
    origin,
    startDate,
    days,
    travellers,
    adults,
    children,
    youngChildren,
    seniors,
    budget,
    vehicle,
    hotelCategory,
    season,
    travelMode,
    style,
    costEstimate,
  }
  const pdfPhotos =
    destinationPdfPhotos[pdfTrip.destination.trim().toLowerCase()] ||
    fallbackPdfPhotos
  const pdfCostEstimate = pdfTrip.costEstimate

  async function downloadTripPdf() {
    const previousTitle = document.title
    const safeDestination =
      pdfTrip.destination
        .trim()
        .replace(/[^a-z0-9]+/gi, '-')
        .replace(/^-|-$/g, '') || 'trip'
    const restorePrintState = () => {
      document.title = previousTitle
      document.body.classList.remove('travel-pdf-print-mode')
      window.removeEventListener('afterprint', restorePrintState)
    }

    document.title = `${safeDestination}-travel-itinerary`
    document.body.classList.add('travel-pdf-print-mode')
    window.addEventListener('afterprint', restorePrintState, { once: true })

    // Wait for the cover image before opening the print dialog so it is
    // included in Android Chrome's generated PDF whenever the host is reachable.
    const pdfImages = Array.from(
      document.querySelectorAll<HTMLImageElement>('.travel-pdf-document img'),
    )
    await Promise.all(
      pdfImages.map(async (image) => {
        image.loading = 'eager'
        try {
          await image.decode()
        } catch {
          // Keep the designed colour blocks and captions if a photo host fails.
        }
      }),
    )

    // Allow the browser a paint to apply the isolated print layout.
    await new Promise<void>((resolve) =>
      window.requestAnimationFrame(() =>
        window.requestAnimationFrame(() => resolve()),
      ),
    )
    window.print()
  }

  async function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const message = draft.trim()
    if (!message || loading) return
    if (!TRAVEL_API_URL) {
      setNotice(t.setup)
      return
    }

    const tripSnapshot = {
      destination,
      origin,
      startDate,
      days,
      travellers,
      adults,
      children,
      youngChildren,
      seniors,
      budget,
      vehicle,
      hotelCategory,
      season,
      travelMode,
      style,
      costEstimate,
    }
    const nextMessages = [
      ...messages,
      { role: 'user' as const, content: message },
    ]
    setMessages(nextMessages)
    setDraft('')
    setNotice(t.researching)
    setLoading(true)

    try {
      const data = await requestTravelPlan({
        destination,
        origin,
        startDate,
        days,
        travellers,
        adults,
        children,
        youngChildren,
        seniors,
        budget,
        vehicle,
        hotelCategory,
        season,
        travelMode,
        style,
        costEstimate: costEstimate
          ? {
              total: costEstimate.total,
              perPerson: costEstimate.perPerson,
              perDay: costEstimate.perDay,
              rateStatus: costEstimate.rateStatus,
              agencySample: costEstimate.agencySample,
              ratesMayBeOutdated: costEstimate.ratesMayBeOutdated,
              confirmBeforeBooking: costEstimate.confirmBeforeBooking,
              rateSource: costEstimate.rateSource,
              rateUpdatedAt: costEstimate.rateUpdatedAt,
              lines: costEstimate.lines.map((line) => ({
                key: line.key,
                amount: line.amount,
              })),
            }
          : null,
        language: lang,
        message,
        history: messages.slice(-4).map(({ role, content }) => ({
          role,
          content: content.slice(0, 800),
        })),
      })
      if (!data.answer) {
        if (data.error === 'ai-temporarily-unavailable') {
          throw new Error(t.temporary)
        }
        throw new Error(data.message || t.error)
      }
      setMessages([
        ...nextMessages,
        {
          role: 'assistant',
          content: data.answer,
          sources: data.sources || [],
          tripSnapshot,
        },
      ])
      setNotice('')
    } catch (error) {
      setNotice(error instanceof Error ? error.message : t.error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <section
      id="travel-chat"
      className="travel-chat"
      aria-labelledby="travel-chat-title"
    >
      <div className="travel-chat-heading">
        <span className="travel-chat-icon">
          <Bot size={21} />
        </span>
        <div>
          <h3 id="travel-chat-title">{t.title}</h3>
          <p>{t.subtitle}</p>
        </div>
        <Sparkles className="travel-chat-sparkle" size={19} />
      </div>
      {latestPlan && (
        <div className="travel-chat-export-row">
          <button
            type="button"
            className="travel-chat-export"
            onClick={downloadTripPdf}
          >
            <FileDown size={17} /> {t.downloadPdf}
          </button>
          <span>Premium itinerary · Print / Save as PDF</span>
        </div>
      )}
      <div className="travel-chat-messages" aria-live="polite">
        {messages.map((item, index) => (
          <article className={`travel-chat-message ${item.role}`} key={index}>
            <div className="travel-chat-bubble">
              <MarkdownMessage content={item.content} />
              {item.sources && item.sources.length > 0 && (
                <div className="travel-chat-sources">
                  <b>{t.sources}</b>
                  {item.sources.map((source) => (
                    <a
                      href={source.url}
                      target="_blank"
                      rel="noreferrer"
                      key={source.url}
                    >
                      {source.title} ↗
                    </a>
                  ))}
                </div>
              )}
              {item.role === 'assistant' && item.tripSnapshot && (
                <div className="travel-chat-resource-links">
                  <b>{t.travelLinks}</b>
                  {getTravelResourceLinks(item.tripSnapshot.destination).map(
                    (link) => (
                      <div
                        className="travel-chat-resource-item"
                        key={link.title}
                      >
                        <span>{link.category}</span>
                        <a href={link.url} target="_blank" rel="noreferrer">
                          {link.title} ↗
                        </a>
                        <small>{link.note}</small>
                      </div>
                    ),
                  )}
                  <p>{t.linkDisclaimer}</p>
                </div>
              )}
            </div>
          </article>
        ))}
        {loading && <p className="travel-chat-loading">{t.researching}</p>}
      </div>
      {messages.length === 1 && !loading && (
        <div
          className="travel-chat-quick-prompts"
          aria-label={t.quick.join(', ')}
        >
          {t.quick.map((prompt) => (
            <button type="button" key={prompt} onClick={() => setDraft(prompt)}>
              {prompt}
              <span>↗</span>
            </button>
          ))}
        </div>
      )}
      {notice && (
        <p className="travel-chat-notice" role="status">
          {notice}
        </p>
      )}
      <form className="travel-chat-form" onSubmit={sendMessage}>
        <textarea
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder={t.placeholder}
          rows={2}
          maxLength={4_000}
          aria-label={t.placeholder}
        />
        <button type="submit" disabled={loading || !draft.trim()}>
          <Send size={16} />
          {t.send}
        </button>
      </form>
      <p className="travel-chat-disclaimer">
        AI-generated planning guidance only. Prices, schedules and availability
        must be verified before booking.
      </p>
      {latestPlan &&
        createPortal(
          <article className="travel-pdf-document" aria-hidden="true">
            <header className="travel-pdf-cover">
              <img
                src={photoUrl(pdfPhotos[0].src, 1800)}
                alt={pdfPhotos[0].alt}
                loading="eager"
              />
              <div className="travel-pdf-cover-shade" />
              <div className="travel-pdf-cover-copy">
                <span>TRAVEL PLANNER AI · PERSONAL JOURNEY GUIDE</span>
                <h1>{pdfTrip.destination}</h1>
                <p>
                  {pdfTrip.origin} to {pdfTrip.destination} · {pdfTrip.days}{' '}
                  days · {pdfTrip.travellers} travellers
                </p>
              </div>
            </header>
            <section className="travel-pdf-summary">
              <div>
                <small>TRAVEL DATES</small>
                <strong>{pdfTrip.startDate || 'Flexible dates'}</strong>
              </div>
              <div>
                <small>TRAVELLERS</small>
                <strong>
                  {pdfTrip.travellers} · {pdfTrip.adults} adults
                  {pdfTrip.children ? ` · ${pdfTrip.children} children` : ''}
                  {pdfTrip.seniors ? ` · ${pdfTrip.seniors} seniors` : ''}
                </strong>
              </div>
              <div>
                <small>TRAVEL STYLE</small>
                <strong>{pdfTrip.style}</strong>
              </div>
              <div>
                <small>TRANSPORT</small>
                <strong>
                  {pdfTrip.travelMode === 'public-to-hub'
                    ? 'Public transport + local vehicle'
                    : 'Private car from origin'}
                </strong>
              </div>
              <div>
                <small>TRIP BUDGET</small>
                <strong>₹{pdfTrip.budget.toLocaleString('en-IN')}</strong>
              </div>
              <div>
                <small>HOTEL CATEGORY</small>
                <strong>{pdfTrip.hotelCategory}</strong>
              </div>
              <div>
                <small>SEASON</small>
                <strong>{pdfTrip.season}</strong>
              </div>
              <div>
                <small>LOCAL / HIRED VEHICLE</small>
                <strong>{pdfTrip.vehicle}</strong>
              </div>
            </section>
            <section className="travel-pdf-gallery">
              <div className="travel-pdf-section-kicker">
                DESTINATION IN PICTURES
              </div>
              <div className="travel-pdf-photo-grid">
                {(
                  destinationPdfPhotos[destination.trim().toLowerCase()] ||
                  fallbackPdfPhotos
                ).map((photo) => (
                  <figure key={photo.src}>
                    <img
                      src={photoUrl(photo.src, 1000)}
                      alt={photo.alt}
                      loading="eager"
                    />
                    <figcaption>{photo.caption}</figcaption>
                  </figure>
                ))}
              </div>
              <p className="travel-pdf-photo-note">
                Destination inspiration photographs. Confirm exact attraction
                locations, access and current conditions before visiting.
              </p>
            </section>
            {pdfCostEstimate && (
              <section className="travel-pdf-budget">
                <div className="travel-pdf-section-kicker">
                  BUDGET & RATE STATUS · INR
                </div>
                {pdfCostEstimate.rateStatus === 'AGENCY' &&
                !pdfCostEstimate.agencySample ? (
                  <>
                    <h2>Agency-provided trip estimate</h2>
                    <div className="travel-pdf-total">
                      ₹{pdfCostEstimate.total.low.toLocaleString('en-IN')} – ₹
                      {pdfCostEstimate.total.high.toLocaleString('en-IN')}
                    </div>
                    <p>
                      Agency-provided rates. Confirm availability and final
                      charges with the agency before booking.
                    </p>
                    <div className="travel-pdf-cost-grid">
                      {pdfCostEstimate.lines.map((line) => (
                        <div key={line.key}>
                          <span>
                            {line.key
                              .replace(/([A-Z])/g, ' $1')
                              .replace(/^./, (value) => value.toUpperCase())}
                          </span>
                          <strong>
                            ₹{line.amount.low.toLocaleString('en-IN')} – ₹
                            {line.amount.high.toLocaleString('en-IN')}
                          </strong>
                        </div>
                      ))}
                    </div>
                  </>
                ) : (
                  <>
                    <h2>Quotation not available</h2>
                    <p>
                      No verified agency rate card is connected for this
                      destination and trip selection. Sample market figures are
                      intentionally hidden and must not be used as a customer
                      quotation.
                    </p>
                    <p>
                      Request current vehicle, hotel, intercity transport,
                      meals, tolls, parking and activity rates from a verified
                      operator before preparing the final quote.
                    </p>
                  </>
                )}
              </section>
            )}
            <section className="travel-pdf-sources">
              <div className="travel-pdf-section-kicker">
                {lang === 'bn'
                  ? 'বুকিং ও প্রয়োজনীয় লিংক'
                  : lang === 'hi'
                    ? 'बुकिंग और उपयोगी लिंक'
                    : 'BOOKING & USEFUL LINKS'}
              </div>
              <h2>
                {lang === 'bn'
                  ? 'হোটেল, যাতায়াত ও স্থানীয় Sightseeing'
                  : lang === 'hi'
                    ? 'होटल, परिवहन और स्थानीय Sightseeing'
                    : 'Hotels, transport and local sightseeing'}
              </h2>
              <p>
                {lang === 'bn'
                  ? 'নিচের লিংকগুলি সরাসরি সার্চ বা বুকিং পোর্টালে নিয়ে যাবে। এগুলি যাচাইকৃত অপারেটর, নিশ্চিত ভাড়া বা বুকিং নয়। টাকা দেওয়ার আগে নিজে যাচাই করুন।'
                  : lang === 'hi'
                    ? 'ये लिंक खोज या बुकिंग पोर्टल खोलते हैं। ये सत्यापित ऑपरेटर, निश्चित किराया या बुकिंग की पुष्टि नहीं हैं। भुगतान से पहले स्वयं जाँचें।'
                    : 'These links open search or booking portals. They are not verified operator endorsements, confirmed fares or bookings. Verify details directly before payment.'}
              </p>
              <div className="travel-pdf-resource-list">
                {getTravelResourceLinks(pdfTrip.destination).map((link) => (
                  <div className="travel-pdf-resource-item" key={link.title}>
                    <strong>{link.category}</strong>
                    <a href={link.url}>{link.title}</a>
                    <small>{link.note}</small>
                    <small>{link.url}</small>
                  </div>
                ))}
              </div>
            </section>
            <section className="travel-pdf-itinerary">
              <div className="travel-pdf-section-kicker">
                YOUR JOURNEY, DAY BY DAY
              </div>
              <MarkdownMessage content={latestPlan.content} />
            </section>
            {latestPlan.sources && latestPlan.sources.length > 0 && (
              <section className="travel-pdf-sources">
                <h3>Research sources</h3>
                {latestPlan.sources.map((source) => (
                  <p key={source.url}>
                    {source.title} — {source.url}
                  </p>
                ))}
              </section>
            )}
            <footer className="travel-pdf-footer">
              <strong>Travel Planner AI</strong>
              <span>Plan smarter. Travel better.</span>
              <p>
                Planning guidance only. Confirm attraction opening days,
                permits, fares, hotel rates, weather and availability with
                official providers before travel. Sample estimates are not
                booking quotations.
              </p>
              <small>
                Destination photographs: Unsplash · image subjects are
                illustrative.
              </small>
            </footer>
          </article>,
          document.body,
        )}
    </section>
  )
}
