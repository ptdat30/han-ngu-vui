import type { ThemeId } from '../../store/useLearningStore';

interface ThemeBadgeIconProps {
  theme: ThemeId;
  size?: number;
  className?: string;
}

/** Cute original kawaii SVG emblems inspired by Hello Kitty (pink bow) & Kuromi (jester hood + pink heart) */
export function ThemeMascot({ theme, size = 36, className = '' }: ThemeBadgeIconProps) {
  if (theme === 'ca') {
    return (
      <img
        src="./ca/ca-1.jpg"
        alt="Em Mèo Cá"
        width={size}
        height={size}
        style={{ width: size, height: size }}
        className={`rounded-2xl object-cover border border-sky-300 shadow-2xs ${className}`}
      />
    );
  }

  if (theme === 'kuromi') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        className={className}
        aria-label="Kuromi Theme"
      >
        {/* Jester ears */}
        <path
          d="M12 28 C8 12, 16 6, 26 16 L24 28 Z"
          fill="#2D193E"
          stroke="#F472B6"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <path
          d="M52 28 C56 12, 48 6, 38 16 L40 28 Z"
          fill="#2D193E"
          stroke="#F472B6"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        {/* Ear pom-poms */}
        <circle cx="12" cy="11" r="4" fill="#F472B6" />
        <circle cx="52" cy="11" r="4" fill="#F472B6" />
        {/* Hood / Head */}
        <ellipse cx="32" cy="37" rx="21" ry="18" fill="#2D193E" />
        {/* White face */}
        <ellipse cx="32" cy="41" rx="14.5" ry="11.5" fill="#FFF7FB" />
        {/* Pink heart on forehead */}
        <path
          d="M32 29 C32 29 27 25.5 27 23 C27 21.5 28.3 20.5 29.7 20.5 C30.8 20.5 31.6 21.2 32 22 C32.4 21.2 33.2 20.5 34.3 20.5 C35.7 20.5 37 21.5 37 23 C37 25.5 32 29 32 29 Z"
          fill="#F472B6"
        />
        {/* Cheeky eyes */}
        <ellipse cx="25.5" cy="40" rx="2.1" ry="2.6" fill="#2D193E" />
        <ellipse cx="38.5" cy="40" rx="2.1" ry="2.6" fill="#2D193E" />
        <circle cx="26.2" cy="39.2" r="0.8" fill="#FFFFFF" />
        <circle cx="39.2" cy="39.2" r="0.8" fill="#FFFFFF" />
        {/* Blush */}
        <ellipse cx="21.5" cy="43.5" rx="2.8" ry="1.6" fill="#FBCFE8" />
        <ellipse cx="42.5" cy="43.5" rx="2.8" ry="1.6" fill="#FBCFE8" />
        {/* Cute nose & smirk */}
        <ellipse cx="32" cy="42.5" rx="1.6" ry="1.1" fill="#F472B6" />
        <path
          d="M29.5 45.5 Q32 47.5 34.5 45.5"
          stroke="#2D193E"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={className}
      aria-label="Hello Kitty Theme"
    >
      {/* Cat ears */}
      <path
        d="M15 26 L13 11 L26 19 Z"
        fill="#FFFFFF"
        stroke="#F472B6"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <path
        d="M49 26 L51 11 L38 19 Z"
        fill="#FFFFFF"
        stroke="#F472B6"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      {/* Head */}
      <ellipse
        cx="32"
        cy="37"
        rx="21"
        ry="17"
        fill="#FFFFFF"
        stroke="#F472B6"
        strokeWidth="2.5"
      />
      {/* Signature Pink Bow */}
      <ellipse cx="40" cy="21" rx="6.5" ry="5" transform="rotate(-15 40 21)" fill="#EC4899" />
      <ellipse cx="49" cy="25" rx="6.5" ry="5" transform="rotate(20 49 25)" fill="#EC4899" />
      <circle cx="44.5" cy="23" r="3.6" fill="#F472B6" stroke="#BE185D" strokeWidth="1.5" />
      {/* Eyes */}
      <ellipse cx="23.5" cy="38.5" rx="2.1" ry="2.7" fill="#3B1224" />
      <ellipse cx="40.5" cy="38.5" rx="2.1" ry="2.7" fill="#3B1224" />
      {/* Blush */}
      <ellipse cx="19" cy="42.5" rx="3" ry="1.8" fill="#FBCFE8" />
      <ellipse cx="45" cy="42.5" rx="3" ry="1.8" fill="#FBCFE8" />
      {/* Cute yellow nose */}
      <ellipse cx="32" cy="41" rx="2.5" ry="1.7" fill="#FBBF24" />
      {/* Whiskers */}
      <path d="M9 36 L16 37.5 M8 41 L16 41 M10 46 L16.5 44.5" stroke="#EC4899" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M55 36 L48 37.5 M56 41 L48 41 M54 46 L47.5 44.5" stroke="#EC4899" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}
