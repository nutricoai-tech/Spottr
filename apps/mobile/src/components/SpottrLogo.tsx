import React from 'react';

export const SpottrMark: React.FC<{ size?: number; rounded?: number }> = ({ size = 32, rounded = 10 }) => (
  <svg
    viewBox="0 0 120 120"
    width={size}
    height={size}
    xmlns="http://www.w3.org/2000/svg"
    style={{ borderRadius: rounded, flexShrink: 0, display: 'block', boxShadow: '0 6px 16px rgba(37, 99, 235, 0.28)' }}
    aria-label="Spottr Logo"
  >
    <defs>
      <linearGradient id="sm-bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#131A2C" />
        <stop offset="100%" stopColor="#06080D" />
      </linearGradient>
      <linearGradient id="sm-blue" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#38BDF8" />
        <stop offset="100%" stopColor="#2563EB" />
      </linearGradient>
    </defs>
    <rect width="120" height="120" fill="url(#sm-bg)" />
    <path d="M88 26 C64 20 34 26 28 45 C24 58 36 65 56 67 C43 60 40 53 44 47 C50 38 70 38 84 41 Z" fill="#FFFFFF" />
    <path d="M32 94 C56 100 86 94 92 75 C96 62 84 55 64 53 C77 60 80 67 76 73 C70 82 50 82 36 79 Z" fill="url(#sm-blue)" />
  </svg>
);
