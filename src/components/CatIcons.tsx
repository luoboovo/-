import React from 'react';

export const CatPaw = ({ className = "w-6 h-6" }: { className?: string }) => (
  <svg viewBox="0 0 100 100" className={className} fill="currentColor">
    <circle cx="50" cy="65" r="25" />
    <circle cx="25" cy="35" r="12" />
    <circle cx="50" cy="20" r="12" />
    <circle cx="75" cy="35" r="12" />
  </svg>
);

export const FishIcon = ({ className = "w-6 h-6" }: { className?: string }) => (
  <svg viewBox="0 0 100 100" className={className} fill="currentColor">
    <path d="M10 50 C20 20, 60 20, 80 50 C60 80, 20 80, 10 50 Z" />
    <path d="M80 50 L95 35 L95 65 Z" />
    <circle cx="25" cy="45" r="3" fill="white" />
  </svg>
);

export const BellIcon = ({ className = "w-6 h-6" }: { className?: string }) => (
  <svg viewBox="0 0 100 100" className={className} fill="currentColor">
    <circle cx="50" cy="55" r="35" />
    <rect x="35" y="15" width="30" height="10" rx="5" />
    <circle cx="50" cy="80" r="8" fill="white" opacity="0.3" />
    <path d="M30 55 H70" stroke="white" strokeWidth="2" />
  </svg>
);

export const MintIcon = ({ className = "w-6 h-6" }: { className?: string }) => (
  <svg viewBox="0 0 100 100" className={className} fill="currentColor">
    <path d="M50 10 C60 30, 90 40, 50 90 C10 40, 40 30, 50 10" />
    <path d="M50 90 C60 70, 80 60, 50 10 C20 60, 40 70, 50 90" stroke="white" strokeWidth="1" fillOpacity="0.5" />
  </svg>
);

export const CanIcon = ({ className = "w-6 h-6" }: { className?: string }) => (
  <svg viewBox="0 0 100 100" className={className} fill="currentColor">
    <rect x="20" y="30" width="60" height="40" rx="5" />
    <ellipse cx="50" cy="30" rx="30" ry="8" />
    <ellipse cx="50" cy="70" rx="30" ry="8" />
    <text x="35" y="55" fontSize="12" fill="white">MEOW</text>
  </svg>
);

export const MouseIcon = ({ className = "w-6 h-6" }: { className?: string }) => (
  <svg viewBox="0 0 100 100" className={className} fill="currentColor">
    <ellipse cx="40" cy="60" rx="25" ry="15" />
    <circle cx="20" cy="45" r="10" />
    <path d="M65 60 Q85 60, 90 40" fill="none" stroke="currentColor" strokeWidth="3" />
    <circle cx="25" cy="60" r="2" fill="white" />
  </svg>
);

export const YarnIcon = ({ className = "w-6 h-6" }: { className?: string }) => (
  <svg viewBox="0 0 100 100" className={className} fill="currentColor">
    <circle cx="50" cy="50" r="40" />
    <path d="M20 50 Q50 20, 80 50 T20 50" fill="none" stroke="white" strokeWidth="2" opacity="0.3" />
    <path d="M50 20 Q80 50, 50 80 T50 20" fill="none" stroke="white" strokeWidth="2" opacity="0.3" />
    <path d="M85 85 Q95 95, 75 95" fill="none" stroke="currentColor" strokeWidth="4" />
  </svg>
);

export const getIcon = (type: string, className?: string) => {
  switch (type) {
    case 'fish': return <FishIcon className={className} />;
    case 'bell': return <BellIcon className={className} />;
    case 'mint': return <MintIcon className={className} />;
    case 'can': return <CanIcon className={className} />;
    case 'mouse': return <MouseIcon className={className} />;
    case 'yarn': return <YarnIcon className={className} />;
    default: return <CatPaw className={className} />;
  }
};
