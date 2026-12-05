import React from 'react';

interface CyberziLogoProps {
  compact?: boolean;
  className?: string;
}

export const CyberziLogo: React.FC<CyberziLogoProps> = ({ compact = false, className = '' }) => {
  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <svg
        width="34"
        height="34"
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <path
          d="M32 6L54 15.5V32C54 45 44.5 55.8 32 59C19.5 55.8 10 45 10 32V15.5L32 6Z"
          fill="var(--bg-secondary)"
          stroke="var(--accent-cyan)"
          strokeWidth="2.8"
        />
        <path
          d="M38.5 23.8C36.6 21.9 34.1 21 31.3 21C25.4 21 21 25.6 21 31.5C21 37.4 25.4 42 31.3 42C34.2 42 36.8 40.9 38.7 38.9"
          stroke="var(--text-primary)"
          strokeWidth="3.4"
          strokeLinecap="round"
        />
        <path d="M31.5 31.5H39.5" stroke="var(--accent-cyan)" strokeWidth="2.4" strokeLinecap="round" />
        <circle cx="42" cy="31.5" r="3.2" fill="var(--accent-violet)" />
      </svg>
      {!compact && (
        <span className="font-display text-lg font-bold tracking-tight text-[var(--text-primary)]">
          CYBER<span className="text-[var(--accent-cyan)]">ZI</span>
        </span>
      )}
    </span>
  );
};
