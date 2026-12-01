import { useState } from 'react';
import { Wrench } from 'lucide-react';

interface ServiceImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle: string;
}

export function ServiceImage({ src, alt, className = '', fallbackTitle }: ServiceImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-slate-100 border border-slate-200 text-slate-600 p-6 text-center ${className}`}
      >
        <Wrench className="w-7 h-7 text-[#0066B3] mb-3" strokeWidth={1.75} aria-hidden="true" />
        <span className="font-display text-sm font-semibold text-slate-900">{fallbackTitle}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
