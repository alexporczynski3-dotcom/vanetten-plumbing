import { Phone } from 'lucide-react';
import { PHONE_DISPLAY, TEL_HREF, type PageId } from '../lib/service-request';
import { VanEttenLogo } from './VanEttenLogo';

interface HeaderProps {
  activePage: PageId;
  onNavigate: (page: PageId) => void;
}

const NAV_ITEMS: Array<{ id: PageId; label: string }> = [
  { id: 'services', label: 'Services' },
  { id: 'area', label: 'Service Area' },
  { id: 'reviews', label: 'Reviews' },
  { id: 'request', label: 'Schedule' },
];

export function Header({ activePage, onNavigate }: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-slate-200">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          aria-label="Van Etten Plumbing & Heating, LLC home"
          className="whitespace-nowrap shrink-0 flex items-center cursor-pointer"
        >
          <VanEttenLogo variant="header" />
        </button>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`py-1 border-b-2 transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'border-[#0066B3] text-slate-950 font-semibold'
                    : 'border-transparent hover:border-[#0066B3] hover:text-slate-950'
                }`}
              >
                {item.label}
              </button>
            );
          })}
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

      {/* Compact mobile page navigation */}
      <nav
        aria-label="Mobile page navigation"
        className="md:hidden border-t border-slate-100 px-3 py-1.5 flex items-center justify-around gap-1 overflow-x-auto bg-white"
      >
        {NAV_ITEMS.map((item) => {
          const isActive = activePage === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`px-2.5 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                isActive ? 'text-[#0066B3] bg-sky-50' : 'text-slate-600'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
