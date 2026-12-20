import { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Calendar,
  ExternalLink,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  RotateCw,
  Star,
} from 'lucide-react';
import { ChatAssistant } from './components/ChatAssistant';
import { Header } from './components/Header';
import { RequestForm } from './components/RequestForm';
import { ServiceImage } from './components/ServiceImage';
import { VanEttenLogo } from './components/VanEttenLogo';
import {
  BOOKING_EMBED_URL,
  BOOKING_SHARE_URL,
  BUSINESS_NAME,
  DIRECTIONS_URL,
  EMAIL_ADDRESS,
  MAILTO_HREF,
  MAP_EMBED_URL,
  PAGE_IDS,
  PHONE_DISPLAY,
  SERVICE_REGION,
  SERVICES,
  TEL_HREF,
  TOWNS,
  type ChatNavigationAction,
  type PageId,
} from './lib/service-request';

interface ServiceItem {
  number: string;
  title: string;
  description: string;
  selectValue: string;
  spanClass: string;
  layout: 'split' | 'stacked' | 'compact';
  image?: {
    src: string;
    alt: string;
    positionClass?: string;
  };
}

const SERVICE_CARDS: ServiceItem[] = [
  {
    number: '01',
    title: 'Water Heaters',
    description:
      'Standard tank and high-efficiency hybrid or tankless water heater repairs and replacements explained plainly, with zero sales pressure.',
    selectValue: SERVICES[0],
    spanClass: 'md:col-span-2 lg:col-span-4',
    layout: 'split',
    image: {
      src: '/assets/aistudio/image_f93cd918.png',
      alt: 'Twin Rheem hybrid heat pump water heaters with copper header piping and shutoff valves',
      positionClass: 'object-[center_22%]',
    },
  },
  {
    number: '02',
    title: 'Plumbing Service',
    description:
      'Leaks, worn water and gas lines, faucets, toilets, and everyday repairs done cleanly and built to last.',
    selectValue: SERVICES[1],
    spanClass: 'md:col-span-1 lg:col-span-2',
    layout: 'stacked',
    image: {
      src: '/assets/aistudio/image_c0c2b18b.png',
      alt: 'Heavy-duty gas piping, pressure regulator, and flanged manifold mounted on brick',
    },
  },
  {
    number: '03',
    title: 'Renovation Plumbing',
    description:
      'Kitchen and bathroom remodels, valve manifolds, line relocations, and clean finish fixture installs.',
    selectValue: SERVICES[2],
    spanClass: 'md:col-span-1 lg:col-span-2',
    layout: 'stacked',
    image: {
      src: '/assets/aistudio/image_6fc827bb.png',
      alt: 'Copper main water shutoff manifold with quarter-turn red ball valves',
      positionClass: 'object-[center_48%]',
    },
  },
  {
    number: '04',
    title: 'New Construction Plumbing',
    description:
      'Full rough-in to finish plumbing, main distribution headers, and hydronic heating systems engineered to Connecticut code for new homes and additions.',
    selectValue: SERVICES[3],
    spanClass: 'md:col-span-2 lg:col-span-4',
    layout: 'split',
    image: {
      src: '/assets/aistudio/image_47e92110.png',
      alt: 'Hydronic heating boiler piping with insulated lines, pressure gauges, and circulator pumps',
    },
  },
  {
    number: '05',
    title: 'Heating Service',
    description:
      'Boiler diagnostics, circulator pumps, zone valves, and seasonal maintenance to keep your home warm through New England winters.',
    selectValue: SERVICES[4],
    spanClass: 'md:col-span-1 lg:col-span-3',
    layout: 'compact',
  },
  {
    number: '06',
    title: '24-Hour Emergency & Upfront Quotes',
    description:
      'Open 24 hours for burst pipes or no heat, with same-day site visits and clear pricing before any work begins.',
    selectValue: SERVICES[5],
    spanClass: 'md:col-span-1 lg:col-span-3',
    layout: 'compact',
  },
];

const REVIEWS = [
  {
    quote: 'They’ve always responded very quickly to voicemails and to service appointments.',
    author: 'Google review',
    context: 'Verified Valley homeowner',
  },
  {
    quote: 'They quoted me what I thought was a very good price.',
    author: 'Google review',
    context: 'Verified Valley homeowner',
  },
  {
    quote: 'Great work and great people.',
    author: 'Google review',
    context: 'Verified Valley homeowner',
  },
  {
    quote:
      'Jake did not pressure me and came out the same day to quote my water heater replacement.',
    author: 'Fabie & Brudnell Bowen',
    context: 'Water heater replacement',
  },
] as const;

function parsePageFromHash(): PageId {
  const clean = window.location.hash.replace(/^#\/?/, '').toLowerCase();
  if ((PAGE_IDS as readonly string[]).includes(clean)) {
    return clean as PageId;
  }
  return 'home';
}

export default function App() {
  const [activePage, setActivePage] = useState<PageId>(() => parsePageFromHash());
  const [selectedService, setSelectedService] = useState<string>('');
  const [selectedTown, setSelectedTown] = useState<string>('');
  const [requestTab, setRequestTab] = useState<'book' | 'form'>('book');
  const [calendarRefresh, setCalendarRefresh] = useState(0);
  const [chatOpen, setChatOpen] = useState(false);

  const navigateTo = useCallback(
    (page: PageId, opts?: { service?: string; town?: string; tab?: 'book' | 'form' }) => {
      if (opts?.service) setSelectedService(opts.service);
      if (opts?.town) setSelectedTown(opts.town);
      if (opts?.tab) setRequestTab(opts.tab);
      setActivePage(page);
      window.location.hash = page === 'home' ? '' : `#/${page}`;
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [],
  );

  useEffect(() => {
    const onHashChange = () => {
      setActivePage(parsePageFromHash());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const handleChatNavigate = (action: ChatNavigationAction) => {
    navigateTo(action.page, {
      service: action.service,
      town: action.town,
      tab: action.page === 'request' ? 'book' : undefined,
    });
  };

  return (
    <div id="top" className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Header
        activePage={activePage}
        onNavigate={(page) => navigateTo(page)}
      />

      <main className="flex-1">
        {/* HOME PAGE */}
        {activePage === 'home' && (
          <>
            <section className="bg-white border-b border-slate-200">
              <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-12 lg:pt-16 lg:pb-16">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
                  <div className="lg:col-span-6 flex flex-col justify-center">
                    <p className="text-sm font-semibold text-[#0066B3]">
                      Open 24 hours · {SERVICE_REGION}
                    </p>

                    <h1
                      className="font-display font-bold tracking-tight text-slate-900 mt-4 leading-[1.08] [text-wrap:balance]"
                      style={{ fontSize: 'clamp(2.25rem, 4vw, 3.5rem)' }}
                    >
                      Plumbing and heating help when you need it.
                    </h1>

                    <p className="mt-5 text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
                      {BUSINESS_NAME} delivers fast responses, honest quotes, and clean workmanship
                      across Seymour and the Naugatuck Valley—from water heaters and service repairs
                      to renovations and new construction.
                    </p>

                    <div className="mt-8 flex flex-wrap items-center gap-3">
                      <a
                        href={TEL_HREF}
                        className="inline-flex items-center justify-center gap-2 px-6 py-3.5 min-h-[48px] rounded-lg bg-[#0066B3] text-white text-sm font-semibold hover:bg-[#004F8C] transition-colors duration-150 whitespace-nowrap shrink-0 tabular-nums"
                      >
                        <Phone className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>Call {PHONE_DISPLAY}</span>
                      </a>
                      <button
                        type="button"
                        onClick={() => navigateTo('request', { tab: 'book' })}
                        className="inline-flex items-center justify-center gap-2 px-6 py-3.5 min-h-[48px] rounded-lg border border-slate-300 bg-white text-slate-900 text-sm font-semibold hover:border-[#0066B3]/40 hover:bg-sky-50/40 transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <Calendar className="w-4 h-4 shrink-0 text-[#0066B3]" aria-hidden="true" />
                        <span>Schedule appointment</span>
                      </button>
                    </div>
                  </div>

                  <div className="lg:col-span-6 flex">
                    <div className="w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-100 aspect-[16/10] lg:aspect-auto lg:min-h-[380px]">
                      <ServiceImage
                        src="/assets/aistudio/image_0e9127d3.png"
                        alt="High-efficiency Navien tankless water heater and copper piping installed by Van Etten Plumbing & Heating, LLC"
                        fallbackTitle={BUSINESS_NAME}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>
                </div>

                {/* Proof strip */}
                <div className="mt-12 pt-8 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-3 gap-6 sm:gap-8">
                  <div className="flex flex-col">
                    <div className="flex items-center gap-2">
                      <span className="font-display text-2xl font-bold text-slate-900 tabular-nums">
                        4.8 / 5
                      </span>
                      <span className="inline-flex items-center text-[#0066B3]" aria-label="4.8 out of 5 stars">
                        <Star className="w-4 h-4 fill-[#0066B3]" aria-hidden="true" />
                      </span>
                    </div>
                    <span className="text-sm text-slate-600 mt-1 tabular-nums">
                      32 Google reviews from Valley homeowners
                    </span>
                  </div>

                  <div className="flex flex-col sm:border-l sm:border-slate-200 sm:pl-8">
                    <span className="font-display text-2xl font-bold text-slate-900 tabular-nums">
                      24/7
                    </span>
                    <span className="text-sm text-slate-600 mt-1">
                      Emergency response day or night
                    </span>
                  </div>

                  <div className="flex flex-col sm:border-l sm:border-slate-200 sm:pl-8">
                    <span className="font-display text-2xl font-bold text-slate-900">
                      Same day
                    </span>
                    <span className="text-sm text-slate-600 mt-1">
                      Upfront quotes before any work starts
                    </span>
                  </div>
                </div>
              </div>
            </section>

            {/* Quick Tour of Core Services & Pages */}
            <section className="py-16 lg:py-20 bg-slate-50">
              <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
                  <div className="max-w-xl">
                    <p className="text-sm font-semibold text-[#0066B3]">Core capabilities</p>
                    <h2 className="font-display text-3xl font-bold tracking-tight text-slate-900 mt-2">
                      Explore our work &amp; book online
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigateTo('services')}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0066B3] hover:text-[#004F8C] whitespace-nowrap cursor-pointer"
                  >
                    <span>View all services</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>

                <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                  {SERVICE_CARDS.slice(0, 4).map((card) => (
                    <button
                      key={card.number}
                      type="button"
                      onClick={() =>
                        navigateTo('services', { service: card.selectValue })
                      }
                      className="text-left bg-white border border-slate-200 rounded-xl overflow-hidden hover:border-sky-300 transition-colors flex flex-col cursor-pointer group"
                    >
                      {card.image && (
                        <div className="aspect-[4/3] w-full bg-slate-100 border-b border-slate-200 overflow-hidden">
                          <ServiceImage
                            src={card.image.src}
                            alt={card.image.alt}
                            fallbackTitle={card.title}
                            className={`w-full h-full object-cover ${card.image.positionClass ?? 'object-center'}`}
                          />
                        </div>
                      )}
                      <div className="p-5 flex-1 flex flex-col justify-between">
                        <div>
                          <span className="font-mono text-xs font-medium text-[#0066B3] tabular-nums">
                            {card.number}
                          </span>
                          <h3 className="font-display text-base font-semibold text-slate-900 mt-1">
                            {card.title}
                          </h3>
                        </div>
                        <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-slate-700 group-hover:text-[#0066B3]">
                          <span>Explore</span>
                          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </span>
                      </div>
                    </button>
                  ))}
                </div>

                {/* Assistant CTA strip */}
                <div className="mt-10 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                  <div>
                    <p className="text-xs font-semibold text-[#0066B3]">AI Booking Assistant</p>
                    <h3 className="font-display text-xl font-bold text-slate-900 mt-1">
                      Need help finding a service or picking an open time?
                    </h3>
                    <p className="text-sm text-slate-600 mt-1.5 max-w-xl">
                      Ask our assistant to jump to any page, answer questions about our services,
                      and pull up our live booking calendar—no sign-in needed.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setChatOpen(true)}
                    className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] rounded-lg bg-[#0B1F3A] text-white text-sm font-semibold hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <MessageSquare className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Open Chat &amp; Book</span>
                  </button>
                </div>
              </div>
            </section>
          </>
        )}

        {/* SERVICES PAGE */}
        {activePage === 'services' && (
          <section className="py-12 lg:py-20 bg-slate-50">
            <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
              <div className="max-w-2xl">
                <p className="text-sm font-semibold text-[#0066B3]">Services</p>
                <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 mt-2 [text-wrap:balance]">
                  Complete plumbing &amp; heating for Valley homes
                </h1>
                <p className="text-slate-600 mt-3 text-base leading-relaxed">
                  Serving Seymour and the Naugatuck Valley with dependable repairs, remodels, and
                  ground-up mechanical systems. Select any service below to schedule or request a
                  quote.
                </p>
              </div>

              <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-6">
                {SERVICE_CARDS.map((card) => {
                  const isSelected = selectedService === card.selectValue;

                  if (card.layout === 'split' && card.image) {
                    return (
                      <button
                        type="button"
                        key={card.number}
                        onClick={() =>
                          navigateTo('request', { service: card.selectValue })
                        }
                        className={`${card.spanClass} text-left bg-white rounded-xl border transition-all duration-150 overflow-hidden grid grid-cols-1 sm:grid-cols-12 items-stretch group cursor-pointer ${
                          isSelected
                            ? 'border-[#0066B3] ring-1 ring-[#0066B3]'
                            : 'border-slate-200 hover:border-sky-300'
                        }`}
                      >
                        <div className="sm:col-span-6 p-6 sm:p-8 flex flex-col justify-between">
                          <div>
                            <span className="font-mono text-xs font-medium text-[#0066B3] tabular-nums">
                              {card.number}
                            </span>
                            <h2 className="font-display text-xl font-semibold text-slate-900 mt-2">
                              {card.title}
                            </h2>
                            <p className="text-sm text-slate-600 mt-2.5 leading-relaxed">
                              {card.description}
                            </p>
                          </div>
                          <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-900 group-hover:text-[#0066B3] transition-colors duration-150">
                            <span>Schedule this service</span>
                            <ArrowRight
                              className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5"
                              aria-hidden="true"
                            />
                          </span>
                        </div>
                        <div className="sm:col-span-6 bg-slate-100 aspect-[4/3] sm:aspect-auto">
                          <ServiceImage
                            src={card.image.src}
                            alt={card.image.alt}
                            fallbackTitle={card.title}
                            className={`w-full h-full object-cover ${card.image.positionClass ?? 'object-center'}`}
                          />
                        </div>
                      </button>
                    );
                  }

                  if (card.layout === 'stacked' && card.image) {
                    return (
                      <button
                        type="button"
                        key={card.number}
                        onClick={() =>
                          navigateTo('request', { service: card.selectValue })
                        }
                        className={`${card.spanClass} text-left bg-white rounded-xl border transition-all duration-150 overflow-hidden flex flex-col justify-between group cursor-pointer ${
                          isSelected
                            ? 'border-[#0066B3] ring-1 ring-[#0066B3]'
                            : 'border-slate-200 hover:border-sky-300'
                        }`}
                      >
                        <div className="w-full bg-slate-100 aspect-[4/3] overflow-hidden border-b border-slate-200">
                          <ServiceImage
                            src={card.image.src}
                            alt={card.image.alt}
                            fallbackTitle={card.title}
                            className={`w-full h-full object-cover ${card.image.positionClass ?? 'object-center'}`}
                          />
                        </div>
                        <div className="p-6 flex-1 flex flex-col justify-between">
                          <div>
                            <span className="font-mono text-xs font-medium text-[#0066B3] tabular-nums">
                              {card.number}
                            </span>
                            <h2 className="font-display text-lg font-semibold text-slate-900 mt-1.5">
                              {card.title}
                            </h2>
                            <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                              {card.description}
                            </p>
                          </div>
                          <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-900 group-hover:text-[#0066B3] transition-colors duration-150">
                            <span>Request quote</span>
                            <ArrowRight
                              className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5"
                              aria-hidden="true"
                            />
                          </span>
                        </div>
                      </button>
                    );
                  }

                  return (
                    <button
                      type="button"
                      key={card.number}
                      onClick={() =>
                        navigateTo('request', { service: card.selectValue })
                      }
                      className={`${card.spanClass} text-left bg-white rounded-xl border p-6 sm:p-7 flex flex-col justify-between transition-all duration-150 group cursor-pointer ${
                        isSelected
                          ? 'border-[#0066B3] ring-1 ring-[#0066B3]'
                          : 'border-slate-200 hover:border-sky-300'
                      }`}
                    >
                      <div>
                        <span className="font-mono text-xs font-medium text-[#0066B3] tabular-nums">
                          {card.number}
                        </span>
                        <h2 className="font-display text-lg font-semibold text-slate-900 mt-2">
                          {card.title}
                        </h2>
                        <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                          {card.description}
                        </p>
                      </div>
                      <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-900 group-hover:text-[#0066B3] transition-colors duration-150">
                        <span>Request quote</span>
                        <ArrowRight
                          className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5"
                          aria-hidden="true"
                        />
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* SERVICE AREA PAGE */}
        {activePage === 'area' && (
          <section className="py-12 lg:py-20 bg-white">
            <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
                <div className="lg:col-span-6 flex flex-col justify-center">
                  <p className="text-sm font-semibold text-[#0066B3]">Service area</p>
                  <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 mt-2 [text-wrap:balance]">
                    {SERVICE_REGION}
                  </h1>
                  <p className="text-slate-600 mt-3 text-base leading-relaxed">
                    Serving Seymour and neighboring Valley towns quickly, day or night. Select your
                    town below to pre-fill a service request or appointment, or call directly at{' '}
                    {PHONE_DISPLAY}.
                  </p>

                  <div className="mt-7 grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                    {TOWNS.map((town, index) => {
                      const active = selectedTown === town;
                      const isCore = index === 0;
                      return (
                        <button
                          type="button"
                          key={town}
                          onClick={() =>
                            navigateTo('request', { town })
                          }
                          aria-pressed={active}
                          className={`px-3.5 py-2.5 min-h-[44px] rounded-lg border text-left text-sm font-medium transition-colors duration-150 flex items-center justify-between gap-2 cursor-pointer ${
                            active
                              ? 'border-[#0066B3] bg-sky-50 text-slate-900'
                              : 'border-slate-200 bg-slate-50 text-slate-800 hover:border-sky-300 hover:bg-white'
                          }`}
                        >
                          <span className="truncate">{town}</span>
                          {isCore && (
                            <span className="text-xs font-mono text-[#0066B3] shrink-0">Core</span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="lg:col-span-6 flex">
                  <div className="w-full min-h-[380px] lg:min-h-[460px] rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
                    <iframe
                      title="Van Etten Plumbing & Heating, LLC service area map centered on Seymour and the Naugatuck Valley, CT"
                      loading="lazy"
                      src={MAP_EMBED_URL}
                      className="w-full h-full min-h-[380px] border-0"
                    />
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* REVIEWS PAGE */}
        {activePage === 'reviews' && (
          <section className="py-12 lg:py-20 bg-slate-50">
            <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold text-[#0066B3]">Reviews</p>
                  <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 mt-2">
                    What customers say
                  </h1>
                </div>
                <p className="text-sm font-medium text-slate-700 tabular-nums">
                  4.8 average rating across 32 Google reviews
                </p>
              </div>

              <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-6">
                {REVIEWS.map((review) => (
                  <figure
                    key={review.quote}
                    className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 flex flex-col justify-between"
                  >
                    <div>
                      <div
                        className="flex items-center gap-1 text-[#0066B3]"
                        aria-label="5 out of 5 stars"
                      >
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star key={i} className="w-4 h-4 fill-[#0066B3]" aria-hidden="true" />
                        ))}
                      </div>
                      <blockquote className="mt-4 text-base sm:text-lg text-slate-900 leading-relaxed font-medium">
                        “{review.quote}”
                      </blockquote>
                    </div>

                    <figcaption className="mt-6 pt-4 border-t border-slate-100 text-xs text-slate-500 flex items-center gap-2">
                      <span className="font-semibold text-slate-700">{review.author}</span>
                      <span aria-hidden="true">·</span>
                      <span>{review.context}</span>
                    </figcaption>
                  </figure>
                ))}
              </div>

              <div className="mt-12 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-xl font-bold text-slate-900">
                    Ready to schedule your visit?
                  </h2>
                  <p className="text-sm text-slate-600 mt-1">
                    Pick an open time online or send a quick service request.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => navigateTo('request', { tab: 'book' })}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] rounded-lg bg-[#0066B3] text-white text-sm font-semibold hover:bg-[#004F8C] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Calendar className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Go to Schedule</span>
                </button>
              </div>
            </div>
          </section>
        )}

        {/* SCHEDULE & CONTACT PAGE */}
        {activePage === 'request' && (
          <section className="py-12 lg:py-20 bg-slate-50">
            <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
                <div className="lg:col-span-4">
                  <p className="text-sm font-semibold text-[#0066B3]">Schedule &amp; Contact</p>
                  <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 mt-2 [text-wrap:balance]">
                    Tell us what&apos;s going on
                  </h1>
                  <p className="text-slate-600 mt-3 text-base leading-relaxed">
                    Book an open time directly online or send a quick service request. For a burst
                    pipe or no heat, please call right away.
                  </p>

                  <div className="mt-7">
                    <VanEttenLogo variant="full" />
                  </div>

                  <div className="mt-7 space-y-5 border-t border-slate-200 pt-7">
                    <div>
                      <p className="text-xs font-semibold text-slate-500">Phone · Open 24 hours</p>
                      <a
                        href={TEL_HREF}
                        className="mt-1.5 inline-flex items-center gap-2 font-display text-xl font-bold text-slate-900 hover:text-[#0066B3] transition-colors duration-150 tabular-nums"
                      >
                        <Phone className="w-5 h-5 text-[#0066B3]" aria-hidden="true" />
                        <span>{PHONE_DISPLAY}</span>
                      </a>
                    </div>

                    <div className="pt-5 border-t border-slate-200">
                      <p className="text-xs font-semibold text-slate-500">Email</p>
                      <a
                        href={MAILTO_HREF}
                        className="mt-1.5 inline-flex items-center gap-2 font-display text-lg font-bold text-slate-900 hover:text-[#0066B3] transition-colors duration-150 break-all"
                      >
                        <Mail className="w-5 h-5 text-[#0066B3] shrink-0" aria-hidden="true" />
                        <span>{EMAIL_ADDRESS}</span>
                      </a>
                    </div>

                    <div className="pt-5 border-t border-slate-200">
                      <p className="text-xs font-semibold text-slate-500">Service region</p>
                      <p className="mt-1.5 flex items-center gap-2 text-sm font-medium text-slate-900">
                        <MapPin className="w-4 h-4 text-[#0066B3] shrink-0" aria-hidden="true" />
                        <span>{SERVICE_REGION}</span>
                      </p>
                      <a
                        href={DIRECTIONS_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-[#0066B3] hover:text-[#004F8C] transition-colors duration-150"
                      >
                        <span>View Valley service map</span>
                        <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      </a>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-8 space-y-5">
                  <div
                    role="region"
                    aria-label="24-hour emergency service"
                    className="bg-red-50 border border-red-200 rounded-xl px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-start gap-3">
                      <AlertTriangle
                        className="w-5 h-5 text-red-700 shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <div>
                        <p className="font-display text-sm font-bold text-red-950">
                          24-Hour Emergency? Don&apos;t wait for a calendar slot.
                        </p>
                        <p className="text-xs text-red-900/90 mt-0.5 leading-relaxed">
                          For burst pipes, active leaks, gas smells, or no heat, call us right away
                          day or night.
                        </p>
                      </div>
                    </div>
                    <a
                      href={TEL_HREF}
                      className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-lg bg-red-700 text-white text-sm font-semibold hover:bg-red-800 transition-colors whitespace-nowrap shrink-0 tabular-nums"
                    >
                      <Phone className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>Call {PHONE_DISPLAY}</span>
                    </a>
                  </div>

                  <div
                    role="tablist"
                    aria-label="Booking method"
                    className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-200/70 rounded-lg"
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={requestTab === 'book'}
                      onClick={() => setRequestTab('book')}
                      className={`px-4 py-2 min-h-[40px] rounded-md text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                        requestTab === 'book'
                          ? 'bg-white text-[#0066B3] shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Book Online
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={requestTab === 'form'}
                      onClick={() => setRequestTab('form')}
                      className={`px-4 py-2 min-h-[40px] rounded-md text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                        requestTab === 'form'
                          ? 'bg-white text-[#0066B3] shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Quick Service Request
                    </button>
                  </div>

                  {requestTab === 'book' ? (
                    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                      <div className="px-5 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                          <h2 className="font-display text-lg font-semibold text-slate-900">
                            Book an initial visit or estimate
                          </h2>
                          <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                            This 1-hour slot is for a checkup, estimate, or small repair during
                            regular hours—bigger jobs (like water heaters or remodels) are
                            scheduled afterward. No Google sign-in needed.
                          </p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => setCalendarRefresh((n) => n + 1)}
                            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 min-h-[38px] rounded-lg border border-slate-300 bg-white text-slate-800 text-xs font-semibold hover:border-[#0066B3]/40 hover:bg-sky-50/40 transition-colors whitespace-nowrap cursor-pointer"
                          >
                            <RotateCw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            <span>Refresh</span>
                          </button>
                          <a
                            href={BOOKING_SHARE_URL}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 min-h-[38px] rounded-lg border border-slate-300 bg-white text-slate-800 text-xs font-semibold hover:border-[#0066B3]/40 hover:bg-sky-50/40 transition-colors whitespace-nowrap shrink-0"
                          >
                            <span>Open in new tab</span>
                            <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          </a>
                        </div>
                      </div>
                      <iframe
                        key={calendarRefresh}
                        src={
                          calendarRefresh > 0
                            ? `${BOOKING_EMBED_URL}&refresh=${calendarRefresh}`
                            : BOOKING_EMBED_URL
                        }
                        title="Van Etten Plumbing & Heating, LLC online appointment booking"
                        className="w-full min-h-[680px] border-0 bg-white"
                      />
                    </div>
                  ) : (
                    <RequestForm selectedService={selectedService} selectedTown={selectedTown} />
                  )}
                </div>
              </div>
            </div>
          </section>
        )}
      </main>

      <footer className="bg-[#0B1F3A] text-slate-300 border-t border-slate-800">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 text-sm">
          <VanEttenLogo variant="footer" />
          <div className="flex flex-col sm:items-end gap-1.5">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-slate-200">
              <span>{SERVICE_REGION}</span>
              <span aria-hidden="true">·</span>
              <a
                href={TEL_HREF}
                className="font-semibold hover:text-white transition-colors duration-150 tabular-nums"
              >
                {PHONE_DISPLAY}
              </a>
              <span aria-hidden="true">·</span>
              <a href={MAILTO_HREF} className="hover:text-white transition-colors duration-150">
                {EMAIL_ADDRESS}
              </a>
            </div>
            <p className="text-slate-400 text-xs">
              © {new Date().getFullYear()} {BUSINESS_NAME}. Open 24 hours.
            </p>
          </div>
        </div>
      </footer>

      <ChatAssistant
        isOpen={chatOpen}
        onToggle={setChatOpen}
        currentPage={activePage}
        onNavigate={handleChatNavigate}
      />
    </div>
  );
}
