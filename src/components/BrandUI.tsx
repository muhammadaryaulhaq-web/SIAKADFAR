import React from 'react';
import { ArrowUpRight } from 'lucide-react';

export function BrandLogo({ onClick }: { onClick?: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 group"
    >
      <span className="w-8 h-8 rounded-lg bg-[#111622] flex items-center justify-center shrink-0">
        <svg viewBox="0 0 24 24" className="w-4.5 h-4.5 text-white" fill="none" stroke="currentColor" strokeWidth="2.4">
          <path d="M4 17V7l5-3 6 3 5-3v10l-5 3-6-3-5 3z" strokeLinejoin="round" />
          <path d="M9 14V4" strokeOpacity="0.65" />
          <path d="M15 17V7" strokeOpacity="0.65" />
        </svg>
      </span>
      <span className="font-display text-lg font-bold tracking-tight text-[#111622] whitespace-nowrap shrink-0">
        SIAKAD FAR
      </span>
    </button>
  );
}

export function ArrowPillButton({
  children,
  onClick,
  type = 'button',
  variant = 'dark',
  className = '',
  disabled = false,
}: {
  children: React.ReactNode;
  onClick?: () => void;
  type?: 'button' | 'submit';
  variant?: 'dark' | 'light';
  className?: string;
  disabled?: boolean;
}) {
  const isDark = variant === 'dark';
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex items-center justify-between gap-3 rounded-full pl-5 pr-2 py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-all duration-150 disabled:opacity-50 ${
        isDark
          ? 'bg-[#111622] text-white hover:bg-[#1f293d]'
          : 'bg-white text-[#111622] border border-[#dce7f7] hover:bg-[#f5f9ff]'
      } ${className}`}
    >
      <span>{children}</span>
      <span
        className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${
          isDark ? 'bg-white text-[#111622]' : 'bg-[#111622] text-white'
        }`}
      >
        <ArrowUpRight className="w-4 h-4" />
      </span>
    </button>
  );
}

export function ResilientImage({
  src,
  alt,
  className = '',
}: {
  src: string;
  alt: string;
  className?: string;
}) {
  const [failed, setFailed] = React.useState(false);

  if (failed) {
    return (
      <div
        className={`flex items-center justify-center bg-gradient-to-br from-[#e7f0fd] to-[#d2e3fa] text-[#2f609d] font-display font-semibold text-sm p-4 text-center ${className}`}
      >
        {alt}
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
