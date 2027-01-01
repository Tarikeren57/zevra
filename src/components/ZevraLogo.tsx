import React from 'react';

interface ZevraLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showWordmark?: boolean;
  showTagline?: boolean;
  lightBackground?: boolean;
  className?: string;
}

/**
 * ZEVRA Official Geometric Emblem & Wordmark
 * Zero Exclusion, Voice, Respect & Awareness
 * Slogan: Respect Beyond the Screen. | Ekranın ötesinde saygı.
 */
export const ZevraLogoMark: React.FC<{
  className?: string;
  variant?: 'onDark' | 'onLight';
}> = ({ className = 'w-9 h-9', variant = 'onDark' }) => {
  const lowerFill = variant === 'onLight' ? '#04122c' : '#f8fafc';
  const centerFill = variant === 'onLight' ? '#04122c' : '#38bdf8';

  return (
    <svg
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="ZEVRA Logo"
    >
      {/* Top-Left Outer Quarter Ring (Royal Blue) */}
      <path
        d="M 6 46.5 A 44 44 0 0 1 46.5 6 L 46.5 16.5 A 33.5 33.5 0 0 0 16.5 46.5 Z"
        fill="#135dff"
      />

      {/* Top-Right Outer Quarter Ring (Cyan / Sky Blue) */}
      <path
        d="M 53.5 6 A 44 44 0 0 1 94 46.5 L 83.5 46.5 A 33.5 33.5 0 0 0 53.5 16.5 Z"
        fill="#12b5ff"
      />

      {/* Top Inner Arch (Sky Blue Semicircle) */}
      <path
        d="M 22.5 46.5 A 27.5 27.5 0 0 1 77.5 46.5 L 67 46.5 A 17 17 0 0 0 33 46.5 Z"
        fill="#19a9ff"
      />

      {/* Center Core Circle */}
      <circle cx="50" cy="50" r="8.2" fill={centerFill} />

      {/* Bottom-Left Connected Double-Ring Emblem Segment */}
      <path
        d="M 6 53.5 L 16.5 53.5 A 33.5 33.5 0 0 0 36.5 80.5 L 36.5 72.5 A 25.5 25.5 0 0 1 22.5 53.5 L 33 53.5 A 17 17 0 0 0 46.5 69.5 L 46.5 94 A 44 44 0 0 1 6 53.5 Z"
        fill={lowerFill}
      />

      {/* Bottom-Right Connected Double-Ring Emblem Segment */}
      <path
        d="M 94 53.5 A 44 44 0 0 1 53.5 94 L 53.5 69.5 A 17 17 0 0 0 67 53.5 L 77.5 53.5 A 25.5 25.5 0 0 1 63.5 72.5 L 63.5 80.5 A 33.5 33.5 0 0 0 83.5 53.5 Z"
        fill={lowerFill}
      />
    </svg>
  );
};

export const ZevraLogo: React.FC<ZevraLogoProps> = ({
  size = 'md',
  showWordmark = true,
  showTagline = false,
  lightBackground = false,
  className = '',
}) => {
  const sizeMap = {
    sm: {
      box: 'w-8 h-8',
      icon: 'w-6 h-6',
      text: 'text-lg tracking-[0.18em]',
      sub: 'text-[9px]',
    },
    md: {
      box: 'w-10 h-10',
      icon: 'w-8 h-8',
      text: 'text-xl tracking-[0.2em]',
      sub: 'text-[10px]',
    },
    lg: {
      box: 'w-12 h-12',
      icon: 'w-10 h-10',
      text: 'text-2xl sm:text-3xl tracking-[0.22em]',
      sub: 'text-xs',
    },
    xl: {
      box: 'w-16 h-16',
      icon: 'w-13 h-13',
      text: 'text-3xl sm:text-4xl tracking-[0.24em]',
      sub: 'text-xs sm:text-sm',
    },
  }[size];

  return (
    <div className={`inline-flex items-center gap-3 select-none ${className}`}>
      <div
        className={`${sizeMap.box} rounded-full bg-white shadow-md border border-sky-400/30 flex items-center justify-center shrink-0 transition-transform group-hover:scale-105`}
      >
        <ZevraLogoMark className={sizeMap.icon} variant="onLight" />
      </div>

      {showWordmark && (
        <div className="flex flex-col justify-center">
          <span
            className={`${sizeMap.text} font-black font-['Outfit'] uppercase leading-none ${
              lightBackground ? 'text-[#04122c]' : 'text-white'
            }`}
          >
            ZEVRA
          </span>
          {showTagline && (
            <span
              className={`${sizeMap.sub} font-semibold tracking-wider text-sky-400 mt-1 whitespace-nowrap`}
            >
              Respect Beyond the Screen • Ekranın Ötesinde Saygı
            </span>
          )}
        </div>
      )}
    </div>
  );
};
