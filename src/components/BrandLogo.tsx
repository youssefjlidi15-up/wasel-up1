import React from 'react';

interface BrandLogoProps {
  className?: string;
}

/** Wasel logo: a copper thread forming the Arabic letter و, with Wusayl's face inside the loop and a knot at the end of the thread. */
export const BrandLogo: React.FC<BrandLogoProps> = ({ className = 'h-9 w-9' }) => (
  <svg
    viewBox="0 0 512 512"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <rect x="8" y="8" width="496" height="496" rx="116" fill="#0150a7" />
    <path d="M372 292 C356 392 252 438 138 432" fill="none" stroke="#e87722" strokeWidth="48" strokeLinecap="round" />
    <ellipse cx="272" cy="208" rx="118" ry="132" fill="#ffffff" stroke="#e87722" strokeWidth="48" transform="rotate(-6 272 208)" />
    <circle cx="232" cy="196" r="17" fill="#0150a7" />
    <circle cx="316" cy="196" r="17" fill="#0150a7" />
    <path d="M248 248 Q272 268 298 248" fill="none" stroke="#0150a7" strokeWidth="13" strokeLinecap="round" />
    <circle cx="128" cy="432" r="27" fill="none" stroke="#e87722" strokeWidth="20" />
    <path d="M104 414 L82 392 M102 438 L74 442" stroke="#e87722" strokeWidth="20" strokeLinecap="round" />
  </svg>
);
