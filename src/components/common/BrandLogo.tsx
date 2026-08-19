import React from 'react';
import { Compass } from 'lucide-react';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showSubtitle?: boolean;
  className?: string;
  badgeText?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  size = 'md',
  showSubtitle = true,
  className = '',
  badgeText = 'EXPEDITIONS',
}) => {
  const iconSizes = {
    sm: 'w-8 h-8 rounded-xl',
    md: 'w-10 h-10 rounded-2xl',
    lg: 'w-13 h-13 rounded-2xl',
  };

  const compassSizes = {
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-7 h-7',
  };

  const titleSizes = {
    sm: 'text-base font-black',
    md: 'text-xl font-black',
    lg: 'text-2xl font-black',
  };

  const badgeSizes = {
    sm: 'text-[9px] px-2 py-0.5',
    md: 'text-[10px] px-2.5 py-0.5',
    lg: 'text-xs px-3 py-1',
  };

  const subtitleSizes = {
    sm: 'text-[10px]',
    md: 'text-[11px]',
    lg: 'text-xs',
  };

  return (
    <div className={`flex items-center gap-3 select-none ${className}`}>
      {/* Mint Squircle Icon Container with Compass Needle */}
      <div
        className={`${iconSizes[size]} bg-[#52e396] text-[#0a1c18] flex items-center justify-center shadow-lg shadow-[#52e396]/20 shrink-0 relative overflow-hidden transition-transform hover:scale-105`}
      >
        {/* Custom Circular Inset Compass Icon */}
        <div className="w-[75%] h-[75%] rounded-full border-[1.8px] border-[#0a1c18] flex items-center justify-center">
          <svg
            viewBox="0 0 24 24"
            className={`${compassSizes[size]} fill-[#0a1c18] text-[#0a1c18]`}
          >
            {/* Diamond needle tilted */}
            <polygon points="12,4 16,12 12,20 8,12" fill="#0a1c18" stroke="#0a1c18" strokeWidth="1" />
            <circle cx="12" cy="12" r="1.5" fill="#52e396" />
          </svg>
        </div>
      </div>

      {/* Brand Title + Expeditions Pill + Tagline */}
      <div className="flex flex-col">
        <div className="flex items-center gap-2">
          <span className={`${titleSizes[size]} tracking-tight text-white font-sans uppercase`}>
            SOLIS
          </span>
          {badgeText && (
            <span
              className={`${badgeSizes[size]} bg-[#52e396] text-[#0a1c18] font-black tracking-wider uppercase rounded-full shadow-sm`}
            >
              {badgeText}
            </span>
          )}
        </div>
        {showSubtitle && (
          <span className={`${subtitleSizes[size]} text-[#8caaa0] font-medium tracking-tight whitespace-nowrap`}>
            Roam Free • Stays & Adventures
          </span>
        )}
      </div>
    </div>
  );
};
