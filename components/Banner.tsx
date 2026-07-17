/**
 * components/Banner.tsx
 *
 * Reusable hero banner used at the top of each RIASEC profile page (checkout
 * summary card and the full profile-detail page). Handles the image, gradient
 * overlay, title, and graceful fallback if the profile-specific banner image
 * fails to load (e.g. missing file, 404, simulated asset failure in admin mode).
 */

import React from 'react';

export interface BannerProps {
  /** Path to the banner image, relative to /public, e.g. "/assets/banners/realista.jpg" */
  src: string;
  /** Accessible alt text describing the banner */
  alt: string;
  /** Small eyebrow/kicker label shown above the title, e.g. "Perfil Vocacional" */
  eyebrow?: string;
  /** Main title text, e.g. the profile name */
  title: string;
  /** Theme color used for the eyebrow badge background */
  themeColor?: string;
  /** Fallback image path used if `src` fails to load */
  fallbackSrc?: string;
  /** Optional extra classes for the outer wrapper */
  className?: string;
}

/**
 * Renders a responsive banner (≈200px tall on desktop, shorter on mobile via
 * aspect-ratio) with a gradient overlay so text stays legible over any image.
 */
export default function Banner({
  src,
  alt,
  eyebrow,
  title,
  themeColor = '#4F46E5',
  fallbackSrc = '/assets/banners/fallback.jpg',
  className = '',
}: BannerProps) {
  return (
    <div
      className={`relative overflow-hidden rounded-3xl border border-slate-200/60 bg-slate-100 w-full aspect-[16/9] sm:aspect-[21/5] sm:h-[200px] ${className}`}
    >
      <img
        src={src}
        alt={alt}
        role="img"
        loading="lazy"
        referrerPolicy="no-referrer"
        className="w-full h-full object-cover object-center transition-all duration-500 ease-in-out"
        onError={(e) => {
          const img = e.target as HTMLImageElement;
          if (img.src.indexOf(fallbackSrc) === -1) {
            console.warn(`[Banner] Failed to load "${src}", falling back to "${fallbackSrc}".`);
            img.src = fallbackSrc;
          }
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/30 to-transparent" />
      <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-6 text-white flex flex-col gap-1.5">
        {eyebrow && (
          <span
            className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-md text-white/95 w-fit"
            style={{ backgroundColor: themeColor }}
          >
            {eyebrow}
          </span>
        )}
        <h2 className="text-xl sm:text-3xl font-display font-black tracking-tight text-white drop-shadow-sm">
          {title}
        </h2>
      </div>
    </div>
  );
}
