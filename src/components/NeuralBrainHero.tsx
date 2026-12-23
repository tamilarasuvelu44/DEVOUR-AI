import React from 'react';

interface NeuralBrainMarkProps {
  size?: number;
  glow?: boolean;
  className?: string;
}

/**
 * Geometric dual-hemisphere wireframe neural brain emblem with violet-to-cyan gradient.
 * Used as the brand mark across the sidebar, chat avatars, and dashboard hero centerpiece.
 */
export function NeuralBrainMark({
  size = 32,
  glow = false,
  className = '',
}: NeuralBrainMarkProps) {
  const uid = React.useId().replace(/:/g, '');
  const gradId = `devour-brain-${uid}`;
  const glowId = `devour-brain-glow-${uid}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 96"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradId} x1="10" y1="12" x2="110" y2="84" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#A855F7" />
          <stop offset="45%" stopColor="#6366F1" />
          <stop offset="100%" stopColor="#22D3EE" />
        </linearGradient>
        {glow && (
          <filter id={glowId} x="-35%" y="-35%" width="170%" height="170%">
            <feGaussianBlur stdDeviation="4.2" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        )}
      </defs>

      <g filter={glow ? `url(#${glowId})` : undefined} stroke={`url(#${gradId})`} strokeLinecap="round" strokeLinejoin="round">
        {/* Left hemisphere outer lobe */}
        <path
          d="M57 18C52 10 40 9 33 16C24 16 17 24 18 33C11 38 9 49 15 57C14 67 22 76 32 76C37 83 49 84 57 78V18Z"
          strokeWidth="2.4"
          fill={`url(#${gradId})`}
          fillOpacity="0.08"
        />
        {/* Right hemisphere outer lobe */}
        <path
          d="M63 18C68 10 80 9 87 16C96 16 103 24 102 33C109 38 111 49 105 57C106 67 98 76 88 76C83 83 71 84 63 78V18Z"
          strokeWidth="2.4"
          fill={`url(#${gradId})`}
          fillOpacity="0.08"
        />

        {/* Wireframe lattice — left hemisphere */}
        <path d="M57 18L43 27L33 16" strokeWidth="1.35" opacity="0.9" />
        <path d="M43 27L30 34L18 33" strokeWidth="1.35" opacity="0.85" />
        <path d="M43 27L46 44L30 34" strokeWidth="1.35" opacity="0.85" />
        <path d="M57 36L46 44L57 54" strokeWidth="1.35" opacity="0.9" />
        <path d="M30 34L27 51L15 57" strokeWidth="1.35" opacity="0.8" />
        <path d="M46 44L27 51L37 64" strokeWidth="1.35" opacity="0.85" />
        <path d="M46 44L37 64L57 62" strokeWidth="1.35" opacity="0.85" />
        <path d="M27 51L32 76L37 64L48 74L57 78" strokeWidth="1.35" opacity="0.85" />
        <path d="M57 26L43 27" strokeWidth="1.2" opacity="0.7" />
        <path d="M48 74L57 62" strokeWidth="1.2" opacity="0.75" />

        {/* Wireframe lattice — right hemisphere */}
        <path d="M63 18L77 27L87 16" strokeWidth="1.35" opacity="0.9" />
        <path d="M77 27L90 34L102 33" strokeWidth="1.35" opacity="0.85" />
        <path d="M77 27L74 44L90 34" strokeWidth="1.35" opacity="0.85" />
        <path d="M63 36L74 44L63 54" strokeWidth="1.35" opacity="0.9" />
        <path d="M90 34L93 51L105 57" strokeWidth="1.35" opacity="0.8" />
        <path d="M74 44L93 51L83 64" strokeWidth="1.35" opacity="0.85" />
        <path d="M74 44L83 64L63 62" strokeWidth="1.35" opacity="0.85" />
        <path d="M93 51L88 76L83 64L72 74L63 78" strokeWidth="1.35" opacity="0.85" />
        <path d="M63 26L77 27" strokeWidth="1.2" opacity="0.7" />
        <path d="M72 74L63 62" strokeWidth="1.2" opacity="0.75" />

        {/* Bridge links across corpus callosum */}
        <path d="M57 36H63M57 54H63M57 66H63" strokeWidth="1.4" opacity="0.8" />

        {/* Neural nodes */}
        <circle cx="43" cy="27" r="2.1" fill="#C084FC" stroke="none" />
        <circle cx="30" cy="34" r="1.8" fill="#A855F7" stroke="none" />
        <circle cx="46" cy="44" r="2.3" fill="#818CF8" stroke="none" />
        <circle cx="27" cy="51" r="1.8" fill="#A855F7" stroke="none" />
        <circle cx="37" cy="64" r="2.1" fill="#6366F1" stroke="none" />
        <circle cx="48" cy="74" r="1.7" fill="#818CF8" stroke="none" />

        <circle cx="77" cy="27" r="2.1" fill="#38BDF8" stroke="none" />
        <circle cx="90" cy="34" r="1.8" fill="#22D3EE" stroke="none" />
        <circle cx="74" cy="44" r="2.3" fill="#22D3EE" stroke="none" />
        <circle cx="93" cy="51" r="1.8" fill="#38BDF8" stroke="none" />
        <circle cx="83" cy="64" r="2.1" fill="#06B6D4" stroke="none" />
        <circle cx="72" cy="74" r="1.7" fill="#38BDF8" stroke="none" />
      </g>
    </svg>
  );
}

/**
 * Flowing violet-and-cyan cosmic aurora wave ribbon backdrop rendered behind the hero stage.
 */
export function CosmicWaveBackdrop() {
  return (
    <div
      className="pointer-events-none absolute inset-x-0 top-0 h-[310px] overflow-hidden select-none"
      aria-hidden="true"
    >
      {/* Ambient radial light blooms */}
      <div className="absolute left-1/2 -top-24 -translate-x-1/2 w-[560px] h-[280px] rounded-full bg-gradient-to-r from-[#7C3AED]/20 via-[#3B82F6]/20 to-[#06B6D4]/20 dark:from-[#7C3AED]/30 dark:via-[#4F46E5]/28 dark:to-[#06B6D4]/25 blur-[72px]" />
      <div className="absolute -left-24 top-12 w-[360px] h-[220px] rounded-full bg-[#9333EA]/12 dark:bg-[#9333EA]/25 blur-[70px]" />
      <div className="absolute -right-24 top-10 w-[360px] h-[220px] rounded-full bg-[#06B6D4]/12 dark:bg-[#06B6D4]/22 blur-[70px]" />

      {/* Layered flowing Bezier energy waves */}
      <svg
        viewBox="0 0 1200 320"
        preserveAspectRatio="xMidYMid slice"
        className="w-full h-full opacity-55 dark:opacity-90"
      >
        <defs>
          <linearGradient id="wave-purple" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#9333EA" stopOpacity="0" />
            <stop offset="30%" stopColor="#A855F7" stopOpacity="0.85" />
            <stop offset="55%" stopColor="#6366F1" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#22D3EE" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="wave-cyan" x1="1" y1="0" x2="0" y2="0">
            <stop offset="0%" stopColor="#06B6D4" stopOpacity="0" />
            <stop offset="32%" stopColor="#38BDF8" stopOpacity="0.85" />
            <stop offset="58%" stopColor="#818CF8" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#A855F7" stopOpacity="0" />
          </linearGradient>
          <filter id="wave-blur" x="-10%" y="-20%" width="120%" height="140%">
            <feGaussianBlur stdDeviation="2.5" />
          </filter>
        </defs>

        <g filter="url(#wave-blur)" fill="none">
          <path d="M-40 165 C 160 80, 290 250, 520 145 S 890 65, 1240 160" stroke="url(#wave-purple)" strokeWidth="2.4" />
          <path d="M-40 190 C 190 120, 320 270, 560 165 S 920 85, 1240 185" stroke="url(#wave-purple)" strokeWidth="1.2" opacity="0.7" />
          <path d="M-40 145 C 210 230, 370 55, 620 145 S 960 220, 1240 105" stroke="url(#wave-cyan)" strokeWidth="2.4" />
          <path d="M-40 128 C 225 205, 395 40, 645 130 S 980 205, 1240 88" stroke="url(#wave-cyan)" strokeWidth="1.1" opacity="0.65" />
        </g>
        <g fill="none">
          <path d="M-40 165 C 160 80, 290 250, 520 145 S 890 65, 1240 160" stroke="url(#wave-purple)" strokeWidth="1" opacity="0.85" />
          <path d="M-40 145 C 210 230, 370 55, 620 145 S 960 220, 1240 105" stroke="url(#wave-cyan)" strokeWidth="1" opacity="0.85" />
        </g>

        {/* Quiet atmospheric starlight specks */}
        <circle cx="190" cy="84" r="1.4" fill="#C4B5FD" opacity="0.75" />
        <circle cx="310" cy="52" r="1" fill="#67E8F9" opacity="0.7" />
        <circle cx="470" cy="110" r="1.2" fill="#E0E7FF" opacity="0.6" />
        <circle cx="760" cy="48" r="1.5" fill="#67E8F9" opacity="0.8" />
        <circle cx="920" cy="95" r="1.2" fill="#C4B5FD" opacity="0.7" />
        <circle cx="1060" cy="68" r="1.3" fill="#38BDF8" opacity="0.65" />
      </svg>

      {/* Bottom fade into canvas */}
      <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#F6F7FB] dark:from-[#070812] to-transparent" />
    </div>
  );
}

/**
 * Wireframe crown emblem for the top-right Model Center card.
 */
export function WorkspaceCrownGraphic({ className = '' }: { className?: string }) {
  return (
    <svg
      width="84"
      height="66"
      viewBox="0 0 84 66"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="devour-crown-grad" x1="8" y1="10" x2="76" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#A855F7" />
          <stop offset="55%" stopColor="#6366F1" />
          <stop offset="100%" stopColor="#22D3EE" />
        </linearGradient>
      </defs>
      <path
        d="M16 49L10 20L29 34L42 12L55 34L74 20L68 49H16Z"
        stroke="url(#devour-crown-grad)"
        strokeWidth="2"
        fill="url(#devour-crown-grad)"
        fillOpacity="0.14"
        strokeLinejoin="round"
      />
      <path
        d="M16 49L29 34L42 49L55 34L68 49"
        stroke="url(#devour-crown-grad)"
        strokeWidth="1.2"
        opacity="0.7"
        strokeLinejoin="round"
      />
      <path d="M18 55H66" stroke="url(#devour-crown-grad)" strokeWidth="2.2" strokeLinecap="round" opacity="0.85" />
      <circle cx="10" cy="18" r="2.2" fill="#A855F7" />
      <circle cx="42" cy="10" r="2.6" fill="#67E8F9" />
      <circle cx="74" cy="18" r="2.2" fill="#38BDF8" />
    </svg>
  );
}
