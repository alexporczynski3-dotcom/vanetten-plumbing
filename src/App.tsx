import { useState } from 'react';
import { ArrowRight, MapPin, Phone, Star } from 'lucide-react';
import { Header } from './components/Header';
import { RequestForm } from './components/RequestForm';
import { ServiceImage } from './components/ServiceImage';
import { VanEttenLogo } from './components/VanEttenLogo';
import {
  ADDRESS_LINE,
  BUSINESS_NAME,
  DIRECTIONS_URL,
  MAP_EMBED_URL,
  PHONE_DISPLAY,
  SERVICES,
  TEL_HREF,
  TOWNS,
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
    title: 'Water heater repair & replacement',
    description:
      'Standard and high-efficiency tank and tankless options explained plainly, with no sales pressure.',
    selectValue: SERVICES[0],
    spanClass: 'md:col-span-2 lg:col-span-4',
    layout: 'split',
    image: {
      src: '/assets/aistudio/image_0e9127d3.png',
      alt: 'High-efficiency Navien wall-hung water heater and copper piping installation',
    },
  },
  {
    number: '02',
    title: 'Pipe repair & replacement',
    description:
      'Leaks, gas and water lines, and full replacements completed cleanly and built to last.',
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
    title: 'Shutoff valves & fixtures',
    description:
      'Main quarter-turn ball valves, backflow preventers, faucets, toilets, and everyday fixes.',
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
    title: 'Heating service',
    description:
      'Hydronic boiler repairs, zone valves, circulators, and seasonal maintenance to keep your home warm through winter.',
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
    title: 'Emergency calls',
    description:
      'We are open 24 hours, so a burst pipe or sudden loss of heat never has to wait until morning.',
    selectValue: SERVICES[4],
    spanClass: 'md:col-span-1 lg:col-span-3',
    layout: 'compact',
  },
  {
    number: '06',
    title: 'Upfront quotes',
    description:
      'Same-day site visits and quotes are common, with straightforward pricing before any work begins.',
    selectValue: SERVICES[5],
    spanClass: 'md:col-span-1 lg:col-span-3',
    layout: 'compact',
  },
];

const REVIEWS = [
  {
    quote: 'They’ve always responded very quickly to voicemails and to service appointments.',
    author: 'Google review',
    context: 'Verified local homeowner',
  },
  {
    quote: 'They quoted me what I thought was a very good price.',
    author: 'Google review',
    context: 'Verified local homeowner',
  },
  {
    quote: 'Great work and great people.',
    author: 'Google review',
    context: 'Verified local homeowner',
  },
  {
    quote:
      'Jake did not pressure me and came out the same day to quote my water heater replacement.',
    author: 'Fabie & Brudnell Bowen',
    context: 'Water heater replacement',
  },
] as const;

export default function App() {
  const [selectedService, setSelectedService] = useState<string>('');
  const [selectedTown, setSelectedTown] = useState<string>('');

  const jumpToRequest = (opts: { service?: string; town?: string }) => {
    if (opts.service) {
      setSelectedService(opts.service);
    }
    if (opts.town) {
      setSelectedTown(opts.town);
    }
    const el = document.getElementById('request');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div id="top" className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Header />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="bg-white border-b border-slate-200">
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-12 lg:pt-16 lg:pb-16">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
              <div className="lg:col-span-6 flex flex-col justify-center">
                <p className="text-sm font-semibold text-[#0066B3]">
                  Open 24 hours · Locally owned in Ansonia, CT
                </p>

                <h1
                  className="font-display font-bold tracking-tight text-slate-900 mt-4 leading-[1.08] [text-wrap:balance]"
                  style={{ fontSize: 'clamp(2.25rem, 4vw, 3.5rem)' }}
                >
                  Plumbing and heating help when you need it.
                </h1>

                <p className="mt-5 text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
                  Fast responses, honest quotes, and tidy work. Call any time for repairs,
                  replacements, and heating service across the Lower Naugatuck Valley.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <a
                    href={TEL_HREF}
                    className="inline-flex items-center justify-center gap-2 px-6 py-3.5 min-h-[48px] rounded-lg bg-[#0066B3] text-white text-sm font-semibold hover:bg-[#004F8C] transition-colors duration-150 whitespace-nowrap shrink-0 tabular-nums"
                  >
                    <Phone className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Call {PHONE_DISPLAY}</span>
                  </a>
                  <a
                    href="#request"
                    className="inline-flex items-center justify-center gap-2 px-6 py-3.5 min-h-[48px] rounded-lg border border-slate-300 bg-white text-slate-900 text-sm font-semibold hover:border-[#0066B3]/40 hover:bg-sky-50/40 transition-colors duration-150 whitespace-nowrap shrink-0"
                  >
                    <span>Request service</span>
                    <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                  </a>
                </div>
              </div>

              <div className="lg:col-span-6 flex">
                <div className="w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-100 aspect-[16/10] lg:aspect-auto lg:min-h-[380px]">
                  <ServiceImage
                    src="/assets/aistudio/image_0e9127d3.png"
                    alt="High-efficiency Navien wall-hung water heater and copper piping installed by Van Etten Plumbing & Heating"
                    fallbackTitle="Precision Plumbing & Heating"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </div>

            {/* Full-width 3-column proof bar */}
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
                  32 Google reviews from local homeowners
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
                  Upfront quotes are common before work starts
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Services Section */}
        <section id="services" className="py-16 lg:py-24 bg-slate-50">
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold text-[#0066B3]">Services</p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 mt-2 [text-wrap:balance]">
                Everything your home&apos;s pipes and heat need
              </h2>
              <p className="text-slate-600 mt-3 text-base leading-relaxed">
                Residential plumbing and heating across Ansonia and the valley, from small valve
                fixes to full system replacements. Select any service below to start a request.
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
                      onClick={() => jumpToRequest({ service: card.selectValue })}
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
                          <h3 className="font-display text-xl font-semibold text-slate-900 mt-2">
                            {card.title}
                          </h3>
                          <p className="text-sm text-slate-600 mt-2.5 leading-relaxed">
                            {card.description}
                          </p>
                        </div>
                        <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-900 group-hover:text-[#0066B3] transition-colors duration-150">
                          <span>Request this service</span>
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
                      onClick={() => jumpToRequest({ service: card.selectValue })}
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
                          <h3 className="font-display text-lg font-semibold text-slate-900 mt-1.5">
                            {card.title}
                          </h3>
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
                    onClick={() => jumpToRequest({ service: card.selectValue })}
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
                      <h3 className="font-display text-lg font-semibold text-slate-900 mt-2">
                        {card.title}
                      </h3>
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

        {/* Service Area Section */}
        <section id="area" className="py-16 lg:py-24 bg-white border-y border-slate-200">
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
              <div className="lg:col-span-6 flex flex-col justify-center">
                <p className="text-sm font-semibold text-[#0066B3]">Service area</p>
                <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 mt-2 [text-wrap:balance]">
                  Proudly serving the Lower Naugatuck Valley
                </h2>
                <p className="text-slate-600 mt-3 text-base leading-relaxed">
                  Based on Colony St in Ansonia, we reach these towns quickly, day or night.
                  Select your town below to pre-fill a service request, or call if you are just
                  outside the valley.
                </p>

                <div className="mt-7 grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {TOWNS.map((town, index) => {
                    const active = selectedTown === town;
                    const isHomeBase = index === 0;
                    return (
                      <button
                        type="button"
                        key={town}
                        onClick={() => jumpToRequest({ town })}
                        aria-pressed={active}
                        className={`px-3.5 py-2.5 min-h-[44px] rounded-lg border text-left text-sm font-medium transition-colors duration-150 flex items-center justify-between gap-2 cursor-pointer ${
                          active
                            ? 'border-[#0066B3] bg-sky-50 text-slate-900'
                            : 'border-slate-200 bg-slate-50 text-slate-800 hover:border-sky-300 hover:bg-white'
                        }`}
                      >
                        <span className="truncate">{town}</span>
                        {isHomeBase && (
                          <span className="text-xs font-mono text-[#0066B3] shrink-0">HQ</span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="lg:col-span-6 flex">
                <div className="w-full min-h-[360px] lg:min-h-[420px] rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
                  <iframe
                    title="Van Etten Plumbing & Heating service area map centered on 15 Colony St, Ansonia, CT"
                    loading="lazy"
                    src={MAP_EMBED_URL}
                    className="w-full h-full min-h-[360px] border-0"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Reviews Section */}
        <section id="reviews" className="py-16 lg:py-24 bg-slate-50">
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-[#0066B3]">Reviews</p>
                <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 mt-2">
                  What customers say
                </h2>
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
          </div>
        </section>

        {/* Request Service Section */}
        <section id="request" className="py-16 lg:py-24 bg-white border-t border-slate-200">
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
              <div className="lg:col-span-5">
                <p className="text-sm font-semibold text-[#0066B3]">Request service</p>
                <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 mt-2 [text-wrap:balance]">
                  Tell us what&apos;s going on
                </h2>
                <p className="text-slate-600 mt-3 text-base leading-relaxed">
                  Send a request and we&apos;ll call you back. For a burst pipe or no heat, call
                  right away.
                </p>

                <div className="mt-8">
                  <VanEttenLogo variant="full" />
                </div>

                <div className="mt-8 space-y-6 border-t border-slate-200 pt-8">
                  <div>
                    <p className="text-xs font-semibold text-slate-500">Phone · Open 24 hours</p>
                    <a
                      href={TEL_HREF}
                      className="mt-1.5 inline-flex items-center gap-2 font-display text-2xl font-bold text-slate-900 hover:text-[#0066B3] transition-colors duration-150 tabular-nums"
                    >
                      <Phone className="w-5 h-5 text-[#0066B3]" aria-hidden="true" />
                      <span>{PHONE_DISPLAY}</span>
                    </a>
                  </div>

                  <div className="pt-6 border-t border-slate-200">
                    <p className="text-xs font-semibold text-slate-500">Shop address</p>
                    <p className="mt-1.5 flex items-center gap-2 text-base font-medium text-slate-900">
                      <MapPin className="w-4 h-4 text-[#0066B3] shrink-0" aria-hidden="true" />
                      <span>{ADDRESS_LINE}</span>
                    </p>
                    <a
                      href={DIRECTIONS_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2.5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#0066B3] hover:text-[#004F8C] transition-colors duration-150"
                    >
                      <span>Get directions</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7">
                <RequestForm selectedService={selectedService} selectedTown={selectedTown} />
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-[#0B1F3A] text-slate-300 border-t border-slate-800">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 text-sm">
          <VanEttenLogo variant="footer" />
          <div className="flex flex-col sm:items-end gap-1.5">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-slate-200">
              <span>{ADDRESS_LINE}</span>
              <span aria-hidden="true">·</span>
              <a
                href={TEL_HREF}
                className="font-semibold hover:text-white transition-colors duration-150 tabular-nums"
              >
                {PHONE_DISPLAY}
              </a>
            </div>
            <p className="text-slate-400 text-xs">
              © {new Date().getFullYear()} {BUSINESS_NAME}. Open 24 hours.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
