import { PHONE_DISPLAY, TEL_HREF } from '../lib/service-request';

interface VanEttenLogoProps {
  variant?: 'header' | 'full' | 'footer';
}

export function VanEttenLogo({ variant = 'header' }: VanEttenLogoProps) {
  if (variant === 'header') {
    return (
      <span className="inline-flex items-baseline font-display text-[1.65rem] font-extrabold italic tracking-[-0.03em] leading-none text-[#0066B3] select-none">
        VanEtten
      </span>
    );
  }

  if (variant === 'footer') {
    return (
      <div className="inline-flex flex-col items-start">
        <span className="font-display text-2xl font-extrabold italic tracking-[-0.03em] leading-none text-[#38BDF8]">
          VanEtten
        </span>
        <span className="mt-1.5 flex items-center gap-2 text-[11px] font-bold tracking-[0.14em] uppercase text-slate-200">
          <span>Plumbing</span>
          <span className="w-2 h-2 rounded-full bg-[#38BDF8] inline-block" aria-hidden="true" />
          <span>Heating</span>
        </span>
      </div>
    );
  }

  return (
    <div className="inline-flex flex-col items-start bg-white border border-slate-200 rounded-xl px-6 py-5">
      <span className="font-display text-4xl sm:text-[2.65rem] font-extrabold italic tracking-[-0.035em] leading-[0.95] text-[#0066B3]">
        VanEtten
      </span>
      <span className="mt-2 flex items-center gap-2.5 text-xs sm:text-sm font-extrabold tracking-[0.14em] uppercase text-slate-950">
        <span>Plumbing</span>
        <span className="w-2.5 h-2.5 rounded-full bg-[#0066B3] inline-block" aria-hidden="true" />
        <span>Heating</span>
      </span>
      <a
        href={TEL_HREF}
        className="mt-1.5 font-display text-xl sm:text-2xl font-extrabold italic tracking-[-0.02em] text-[#0066B3] hover:text-[#004F8C] transition-colors duration-150 tabular-nums"
      >
        {PHONE_DISPLAY.replace(/[()]/g, '').replace(' ', '-')}
      </a>
    </div>
  );
}
