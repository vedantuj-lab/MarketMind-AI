import React from 'react';

interface BrandLogoProps {
  variant?: 'full' | 'compact';
  tone?: 'dark' | 'light';
  className?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  variant = 'full',
  tone = 'dark',
  className = '',
}) => {
  const textColor = tone === 'light' ? 'text-[#F4F3EF]' : 'text-[#20272B]';
  const subColor = tone === 'light' ? 'text-[#C5A978]' : 'text-[#356C5B]';

  return (
    <span className={`inline-flex items-center gap-2.5 select-none whitespace-nowrap shrink-0 ${className}`}>
      <svg
        width="30"
        height="30"
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          width="36"
          height="36"
          rx="8"
          fill={tone === 'light' ? '#2C393D' : '#202A2D'}
        />
        <path
          d="M7 25C13.5 25 14.5 15 21 11.5"
          stroke="#356C5B"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
        <path
          d="M7 18C13.5 18 15 15 21 11.5"
          stroke="#C5A978"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
        <path
          d="M7 11.5C13 11.5 16 11.5 21 11.5"
          stroke="#B77D61"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
        <path
          d="M21 11.5L28 18L21 24.5"
          stroke="#F4F3EF"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="21" cy="11.5" r="2.5" fill="#C5A978" />
      </svg>
      {variant === 'full' && (
        <span className="inline-flex items-baseline gap-1.5">
          <span className={`font-semibold tracking-[0.06em] text-sm ${textColor}`}>
            MARKETMIND
          </span>
          <span className={`font-mono text-[11px] font-medium tracking-wider ${subColor}`}>
            AI
          </span>
        </span>
      )}
    </span>
  );
};
