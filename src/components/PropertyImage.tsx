import { useState } from 'react';

interface PropertyImageProps {
  src?: string | null;
  alt: string;
  title?: string;
  pendingLabel?: string;
  className?: string;
}

export function PropertyImage({
  src,
  alt,
  pendingLabel = 'Imágenes pendientes',
  className = '',
}: PropertyImageProps) {
  const [hasError, setHasError] = useState(false);

  if (!src || hasError) {
    return (
      <div
        className={`w-full h-full bg-gradient-to-b from-slate-100 via-slate-50 to-slate-100/90 flex flex-col items-center justify-center p-6 text-center select-none ${className}`}
        role="img"
        aria-label={`${alt} — ${pendingLabel}`}
      >
        {/* Architectural Country House Silhouette */}
        <svg
          viewBox="0 0 220 120"
          className="w-44 h-24 text-slate-300 mb-2.5 shrink-0"
          fill="none"
          aria-hidden="true"
        >
          {/* Rolling hills horizon */}
          <path
            d="M8 96 Q 48 76, 92 92 T 212 90"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            opacity="0.55"
          />
          {/* Left cypress/pine trees silhouette */}
          <path
            d="M32 95 V76 M24 83 L32 64 L40 83 Z"
            fill="currentColor"
            opacity="0.45"
          />
          <path
            d="M46 95 V80 M40 86 L46 72 L52 86 Z"
            fill="currentColor"
            opacity="0.35"
          />
          {/* Right organic tree canopy silhouette */}
          <circle cx="178" cy="76" r="10" fill="currentColor" opacity="0.38" />
          <circle cx="187" cy="80" r="7" fill="currentColor" opacity="0.3" />
          <path
            d="M178 86 V95"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            opacity="0.45"
          />

          {/* Main Country House Silhouette: pitched roof, deep veranda eaves, chimney */}
          <path
            d="M142 40 H150 V52"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="currentColor"
            opacity="0.65"
          />
          {/* Pitched main roof & veranda roof */}
          <path
            d="M54 66 L110 32 L166 66 H154 V95 H66 V66 Z"
            fill="currentColor"
            opacity="0.72"
          />
          {/* Veranda porch roof extension */}
          <path
            d="M58 66 L110 34 L162 66"
            stroke="#94A3B8"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Veranda columns & wide terrace opening cutouts */}
          <rect x="76" y="70" width="14" height="16" rx="1" fill="#F8FAFC" opacity="0.9" />
          <rect x="96" y="70" width="28" height="25" rx="1" fill="#F8FAFC" opacity="0.95" />
          <rect x="130" y="70" width="14" height="16" rx="1" fill="#F8FAFC" opacity="0.9" />
          {/* Ground baseline */}
          <line
            x1="18"
            y1="96"
            x2="202"
            y2="96"
            stroke="#CBD5E1"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>

        <span className="text-xs font-semibold tracking-wide text-slate-500">
          {pendingLabel}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={`w-full h-full object-cover ${className}`}
      loading="lazy"
    />
  );
}
