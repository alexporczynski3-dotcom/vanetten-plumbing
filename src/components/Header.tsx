import { Phone } from 'lucide-react';
import { PHONE_DISPLAY, TEL_HREF } from '../lib/service-request';
import { VanEttenLogo } from './VanEttenLogo';

export function Header() {
  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-slate-200">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        <a
          href="#top"
          aria-label="Van Etten Plumbing & Heating home"
          className="whitespace-nowrap shrink-0 flex items-center"
        >
          <VanEttenLogo variant="header" />
        </a>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600"
        >
          <a
            href="#services"
            className="py-1 border-b-2 border-transparent hover:border-[#0066B3] hover:text-slate-950 transition-colors duration-150 whitespace-nowrap shrink-0"
          >
            Services
          </a>
          <a
            href="#area"
            className="py-1 border-b-2 border-transparent hover:border-[#0066B3] hover:text-slate-950 transition-colors duration-150 whitespace-nowrap shrink-0"
          >
            Service Area
          </a>
          <a
            href="#reviews"
            className="py-1 border-b-2 border-transparent hover:border-[#0066B3] hover:text-slate-950 transition-colors duration-150 whitespace-nowrap shrink-0"
          >
            Reviews
          </a>
          <a
            href="#request"
            className="py-1 border-b-2 border-transparent hover:border-[#0066B3] hover:text-slate-950 transition-colors duration-150 whitespace-nowrap shrink-0"
          >
            Request Service
          </a>
        </nav>

        <div className="flex items-center shrink-0">
          <a
            href={TEL_HREF}
            className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[40px] rounded-lg bg-[#0066B3] text-white text-sm font-semibold hover:bg-[#004F8C] transition-colors duration-150 whitespace-nowrap shrink-0 tabular-nums"
          >
            <Phone className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Call {PHONE_DISPLAY}</span>
          </a>
        </div>
      </div>
    </header>
  );
}
