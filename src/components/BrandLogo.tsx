import React from 'react';

interface BrandLogoProps {
  compact?: boolean;
  inverted?: boolean;
  size?: number;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ compact = false, inverted = true, size = 22 }) => {
  return (
    <div className="flex items-center gap-2 shrink-0 select-none">
      <svg
        width={size}
        height={size}
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-label="SMART SHEET logo"
        className="shrink-0"
      >
        <rect x="2" y="2" width="28" height="28" rx="6" fill={inverted ? '#ffffff' : '#107c41'} />
        <rect x="5" y="6" width="22" height="5" rx="1.5" fill={inverted ? '#107c41' : '#ffffff'} />
        <rect x="5" y="13.5" width="9" height="5" rx="1.2" fill={inverted ? '#22a35d' : '#a7f3d0'} />
        <rect x="16" y="13.5" width="11" height="5" rx="1.2" fill={inverted ? '#185c37' : '#ffffff'} fillOpacity={inverted ? 0.85 : 0.9} />
        <rect x="5" y="21" width="9" height="5" rx="1.2" fill={inverted ? '#185c37' : '#d1fae5'} fillOpacity={inverted ? 0.65 : 0.9} />
        <rect x="16" y="21" width="11" height="5" rx="1.2" fill={inverted ? '#107c41' : '#6ee7b7'} />
      </svg>
      {!compact && (
        <span
          className="font-bold tracking-tight whitespace-nowrap shrink-0 text-[13px] leading-none"
          style={{ color: inverted ? 'var(--ss-titlebar-text)' : 'var(--ss-primary)' }}
        >
          SMART SHEET
        </span>
      )}
    </div>
  );
};
