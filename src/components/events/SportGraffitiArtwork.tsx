import React from 'react';

export interface GraffitiFigureSpec {
  id: string;
  label: string;
  side: 'LEFT' | 'RIGHT';
}

export const LEFT_EIGHT_SPORTS: GraffitiFigureSpec[] = [
  { id: 'cricket', label: 'Cricket', side: 'LEFT' },
  { id: 'box-cricket', label: 'Box Cricket', side: 'LEFT' },
  { id: 'football', label: 'Football', side: 'LEFT' },
  { id: 'futsal', label: 'Futsal', side: 'LEFT' },
  { id: 'basketball', label: 'Basketball', side: 'LEFT' },
  { id: 'volleyball', label: 'Volleyball', side: 'LEFT' },
  { id: 'throwball', label: 'Throwball', side: 'LEFT' },
  { id: 'badminton', label: 'Badminton', side: 'LEFT' },
];

export const RIGHT_EIGHT_SPORTS: GraffitiFigureSpec[] = [
  { id: 'chess', label: 'Chess', side: 'RIGHT' },
  { id: 'table-tennis', label: 'Table Tennis', side: 'RIGHT' },
  { id: 'pool-billiards', label: 'Pool', side: 'RIGHT' },
  { id: 'carrom', label: 'Carrom', side: 'RIGHT' },
  { id: 'tug-of-war', label: 'Tug of War', side: 'RIGHT' },
  { id: 'athletics', label: 'Athletics', side: 'RIGHT' },
  { id: 'kabaddi', label: 'Kabaddi', side: 'RIGHT' },
  { id: 'kho-kho', label: 'Kho-Kho', side: 'RIGHT' },
];

/**
 * Hand-crafted expressive stencil / brush-graffiti athletic action silhouettes
 * for all 16 university sports, rendered cleanly with dynamic CSS theme colors.
 */
export function SportGraffitiFigure({
  sportId,
  accentVar,
}: {
  sportId: string;
  accentVar: string;
}) {
  const renderPose = () => {
    switch (sportId) {
      case 'cricket':
        // Batsman executing high lofted cover drive
        return (
          <g>
            <circle cx="52" cy="24" r="7" fill="currentColor" />
            <path d="M48 33 L62 42 L56 64 L40 60 Z" fill="currentColor" />
            <path d="M44 60 L34 90 M54 62 L68 90" stroke="currentColor" strokeWidth="7" strokeLinecap="round" />
            <path d="M58 40 L78 24 L94 12" stroke={accentVar} strokeWidth="6" strokeLinecap="round" />
            <circle cx="96" cy="24" r="4" fill={accentVar} />
            <path d="M18 88 L18 66 M24 88 L24 66 M30 88 L30 66" stroke="currentColor" strokeWidth="2.5" opacity="0.7" />
          </g>
        );
      case 'box-cricket':
        // Explosive slogger hitting overhead inside enclosed net arc
        return (
          <g>
            <path d="M12 22 Q55 6 98 22" stroke={accentVar} strokeWidth="2" strokeDasharray="4 4" fill="none" opacity="0.7" />
            <circle cx="48" cy="28" r="6.5" fill="currentColor" />
            <path d="M44 37 L58 46 L52 68 L38 64 Z" fill="currentColor" />
            <path d="M40 65 L32 90 M52 67 L66 88" stroke="currentColor" strokeWidth="6.5" strokeLinecap="round" />
            <path d="M55 43 L78 32 L92 18" stroke={accentVar} strokeWidth="5.5" strokeLinecap="round" />
            <circle cx="88" cy="34" r="3.5" fill={accentVar} />
          </g>
        );
      case 'football':
        // Striker leaning into dynamic airborne volley kick
        return (
          <g>
            <circle cx="42" cy="24" r="7" fill="currentColor" />
            <path d="M36 33 L50 40 L44 62 L30 56 Z" fill="currentColor" />
            <path d="M33 58 L24 88 M43 59 L74 48" stroke="currentColor" strokeWidth="7" strokeLinecap="round" />
            <path d="M32 36 L18 46 M49 38 L66 28" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
            <circle cx="86" cy="44" r="7.5" fill={accentVar} />
            <path d="M74 44 L80 44" stroke={accentVar} strokeWidth="3" strokeDasharray="3 3" />
          </g>
        );
      case 'futsal':
        // Quick-step dribbler cutting past ball
        return (
          <g>
            <circle cx="56" cy="23" r="6.5" fill="currentColor" />
            <path d="M48 31 L62 37 L54 59 L40 53 Z" fill="currentColor" />
            <path d="M42 55 L28 84 M52 57 L68 85" stroke="currentColor" strokeWidth="6.5" strokeLinecap="round" />
            <path d="M46 34 L30 46 M60 36 L76 44" stroke="currentColor" strokeWidth="4.5" strokeLinecap="round" />
            <circle cx="72" cy="86" r="6.5" fill={accentVar} />
            <path d="M18 76 Q46 70 64 84" stroke={accentVar} strokeWidth="2.5" strokeDasharray="4 4" fill="none" />
          </g>
        );
      case 'basketball':
        // Airborne slam dunk / jump shot silhouette
        return (
          <g>
            <circle cx="46" cy="28" r="6.5" fill="currentColor" />
            <path d="M42 37 L56 43 L50 67 L36 62 Z" fill="currentColor" />
            <path d="M38 64 L30 88 M49 66 L58 92" stroke="currentColor" strokeWidth="6.5" strokeLinecap="round" />
            <path d="M54 39 L68 18 L76 14" stroke="currentColor" strokeWidth="5.5" strokeLinecap="round" />
            <circle cx="84" cy="14" r="7" fill={accentVar} />
            <line x1="92" y1="22" x2="104" y2="22" stroke={accentVar} strokeWidth="3" />
            <path d="M94 22 L96 34 M102 22 L100 34" stroke={accentVar} strokeWidth="1.8" opacity="0.7" />
          </g>
        );
      case 'volleyball':
        // Jumping net spiker smashing downward
        return (
          <g>
            <circle cx="48" cy="24" r="6.5" fill="currentColor" />
            <path d="M42 32 L56 38 L48 62 L34 56 Z" fill="currentColor" />
            <path d="M36 58 L28 84 M47 60 L58 84" stroke="currentColor" strokeWidth="6.5" strokeLinecap="round" />
            <path d="M54 34 L68 16" stroke="currentColor" strokeWidth="5.5" strokeLinecap="round" />
            <circle cx="77" cy="16" r="6.5" fill={accentVar} />
            <line x1="88" y1="28" x2="88" y2="92" stroke="currentColor" strokeWidth="2.5" strokeDasharray="4 3" opacity="0.6" />
          </g>
        );
      case 'throwball':
        // Two-hand high overhead jump release over net
        return (
          <g>
            <circle cx="46" cy="27" r="6.5" fill="currentColor" />
            <path d="M40 36 L54 40 L48 63 L36 60 Z" fill="currentColor" />
            <path d="M38 62 L30 88 M48 62 L58 88" stroke="currentColor" strokeWidth="6.5" strokeLinecap="round" />
            <path d="M42 38 L58 20 M52 38 L64 22" stroke="currentColor" strokeWidth="4.8" strokeLinecap="round" />
            <circle cx="70" cy="17" r="6.5" fill={accentVar} />
            <path d="M78 20 Q92 28 98 44" stroke={accentVar} strokeWidth="2.5" strokeDasharray="3 3" fill="none" />
          </g>
        );
      case 'badminton':
        // Explosive jump smash with shuttle trail
        return (
          <g>
            <circle cx="42" cy="28" r="6.5" fill="currentColor" />
            <path d="M36 37 L50 41 L44 64 L32 60 Z" fill="currentColor" />
            <path d="M33 62 L24 88 M43 63 L60 84" stroke="currentColor" strokeWidth="6.5" strokeLinecap="round" />
            <path d="M48 38 L66 20" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
            <ellipse cx="74" cy="13" rx="8" ry="10" transform="rotate(-35 74 13)" stroke={accentVar} strokeWidth="3" fill="none" />
            <polygon points="86,28 96,24 91,34" fill={accentVar} />
          </g>
        );
      case 'chess':
        // Graffiti Chess Knight & King Crown motif
        return (
          <g>
            <path d="M26 88 L76 88 L72 78 L30 78 Z" fill="currentColor" />
            <path
              d="M36 78 C36 60 40 52 32 42 L26 44 L24 34 L38 22 L46 14 L52 24 C66 26 70 42 64 56 C58 66 64 72 68 78 Z"
              fill="currentColor"
            />
            <path d="M74 20 L80 34 L88 22 L94 34 L98 20 L94 42 L78 42 Z" fill={accentVar} />
          </g>
        );
      case 'table-tennis':
        // Counter-loop forehand paddle drive stance
        return (
          <g>
            <circle cx="44" cy="24" r="6.5" fill="currentColor" />
            <path d="M38 33 L54 39 L48 63 L34 59 Z" fill="currentColor" />
            <path d="M35 61 L24 88 M47 61 L64 88" stroke="currentColor" strokeWidth="6.5" strokeLinecap="round" />
            <path d="M52 38 L72 30" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
            <circle cx="80" cy="27" r="9" fill={accentVar} />
            <circle cx="96" cy="20" r="3.5" fill="currentColor" />
            <line x1="20" y1="90" x2="98" y2="90" stroke={accentVar} strokeWidth="3" opacity="0.65" />
          </g>
        );
      case 'pool-billiards':
        // Player leaning down over cue stick break shot
        return (
          <g>
            <circle cx="38" cy="36" r="6" fill="currentColor" />
            <path d="M32 45 L52 49 L44 69 L28 66 Z" fill="currentColor" />
            <path d="M30 67 L22 90 M42 68 L52 90" stroke="currentColor" strokeWidth="6" strokeLinecap="round" />
            <line x1="16" y1="62" x2="88" y2="54" stroke={accentVar} strokeWidth="4" strokeLinecap="round" />
            <circle cx="94" cy="53" r="6.5" fill={accentVar} />
            <circle cx="94" cy="53" r="2.5" fill="currentColor" />
          </g>
        );
      case 'carrom':
        // Focused hand striker flick + Queen & coin cluster
        return (
          <g>
            <rect x="20" y="20" width="68" height="68" rx="8" stroke="currentColor" strokeWidth="4" fill="none" />
            <circle cx="54" cy="46" r="10" stroke={accentVar} strokeWidth="2.5" fill="none" />
            <circle cx="54" cy="46" r="5" fill={accentVar} />
            <circle cx="46" cy="40" r="4" fill="currentColor" />
            <circle cx="62" cy="40" r="4" fill="currentColor" />
            <circle cx="54" cy="74" r="6" fill={accentVar} />
            <path d="M54 68 L54 56" stroke={accentVar} strokeWidth="2.5" strokeDasharray="3 3" />
          </g>
        );
      case 'tug-of-war':
        // Anchored athlete leaning hard back pulling taut rope
        return (
          <g>
            <circle cx="38" cy="30" r="6.5" fill="currentColor" />
            <path d="M34 39 L48 44 L44 68 L28 63 Z" fill="currentColor" />
            <path d="M30 65 L20 90 M42 66 L54 88" stroke="currentColor" strokeWidth="7" strokeLinecap="round" />
            <path d="M46 44 L66 52" stroke="currentColor" strokeWidth="5.5" strokeLinecap="round" />
            <line x1="12" y1="58" x2="98" y2="48" stroke={accentVar} strokeWidth="5" strokeLinecap="round" />
            <rect x="74" y="45" width="4" height="12" fill={accentVar} />
          </g>
        );
      case 'athletics':
        // Sprinter driving powerfully forward out of blocks
        return (
          <g>
            <circle cx="64" cy="24" r="6.5" fill="currentColor" />
            <path d="M44 40 L64 32 L54 54 L38 56 Z" fill="currentColor" />
            <path d="M40 55 L18 76 M52 53 L78 82" stroke="currentColor" strokeWidth="7" strokeLinecap="round" />
            <path d="M58 34 L82 28 M46 42 L26 32" stroke="currentColor" strokeWidth="5.5" strokeLinecap="round" />
            <path d="M12 36 L34 36 M10 50 L28 50" stroke={accentVar} strokeWidth="3" strokeLinecap="round" />
          </g>
        );
      case 'kabaddi':
        // Lunging raider hand stretch across bonus line
        return (
          <g>
            <circle cx="66" cy="30" r="6.5" fill="currentColor" />
            <path d="M42 44 L64 38 L56 60 L38 60 Z" fill="currentColor" />
            <path d="M40 60 L20 84 M54 60 L72 86" stroke="currentColor" strokeWidth="7" strokeLinecap="round" />
            <path d="M62 40 L94 34" stroke={accentVar} strokeWidth="6" strokeLinecap="round" />
            <line x1="86" y1="22" x2="86" y2="90" stroke={accentVar} strokeWidth="3" strokeDasharray="5 4" />
          </g>
        );
      case 'kho-kho':
      default:
        // Dynamic sky-dive tag near wooden pole
        return (
          <g>
            <circle cx="68" cy="32" r="6" fill="currentColor" />
            <path d="M36 44 L64 36 L58 54 L34 56 Z" fill="currentColor" />
            <path d="M36 53 L14 68 M48 54 L26 78" stroke="currentColor" strokeWidth="6.5" strokeLinecap="round" />
            <path d="M62 39 L88 32" stroke={accentVar} strokeWidth="5.5" strokeLinecap="round" />
            <rect x="92" y="16" width="6" height="74" rx="2" fill={accentVar} />
          </g>
        );
    }
  };

  return (
    <svg viewBox="0 0 110 105" className="w-full h-full overflow-visible" aria-hidden="true">
      {/* Subtle Graffiti Paint Splatter & Speed Halo */}
      <circle cx="24" cy="22" r="4" fill={accentVar} opacity="0.35" />
      <circle cx="88" cy="78" r="3" fill={accentVar} opacity="0.3" />
      <path d="M10 94 Q55 99 98 93" stroke={accentVar} strokeWidth="2.5" strokeLinecap="round" opacity="0.35" fill="none" />
      {renderPose()}
    </svg>
  );
}
