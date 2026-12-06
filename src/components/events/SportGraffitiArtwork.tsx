import React from 'react';

export interface GraffitiFigureSpec {
  id: string;
  label: string;
  side: 'LEFT' | 'RIGHT';
  image: string;
  accentColor: string;
}

export const LEFT_EIGHT_SPORTS: GraffitiFigureSpec[] = [
  { id: 'cricket', label: 'Cricket', side: 'LEFT', image: '/images/sports/characters/cricket.png', accentColor: '#D97706' },
  { id: 'box-cricket', label: 'Box Cricket', side: 'LEFT', image: '/images/sports/characters/box-cricket.png', accentColor: '#DC2626' },
  { id: 'football', label: 'Football', side: 'LEFT', image: '/images/sports/characters/football.png', accentColor: '#2563EB' },
  { id: 'futsal', label: 'Futsal', side: 'LEFT', image: '/images/sports/characters/futsal.png', accentColor: '#059669' },
  { id: 'basketball', label: 'Basketball', side: 'LEFT', image: '/images/sports/characters/basketball.png', accentColor: '#EA580C' },
  { id: 'volleyball', label: 'Volleyball', side: 'LEFT', image: '/images/sports/characters/volleyball.png', accentColor: '#0284C7' },
  { id: 'throwball', label: 'Throwball', side: 'LEFT', image: '/images/sports/characters/throwball.png', accentColor: '#7C3AED' },
  { id: 'badminton', label: 'Badminton', side: 'LEFT', image: '/images/sports/characters/badminton.png', accentColor: '#16A34A' },
];

export const RIGHT_EIGHT_SPORTS: GraffitiFigureSpec[] = [
  { id: 'chess', label: 'Chess', side: 'RIGHT', image: '/images/sports/characters/chess.png', accentColor: '#CA8A04' },
  { id: 'table-tennis', label: 'Table Tennis', side: 'RIGHT', image: '/images/sports/characters/table-tennis.png', accentColor: '#B91C1C' },
  { id: 'pool-billiards', label: 'Pool', side: 'RIGHT', image: '/images/sports/characters/pool-billiards.png', accentColor: '#1D4ED8' },
  { id: 'carrom', label: 'Carrom', side: 'RIGHT', image: '/images/sports/characters/carrom.png', accentColor: '#D97706' },
  { id: 'tug-of-war', label: 'Tug of War', side: 'RIGHT', image: '/images/sports/characters/tug-of-war.png', accentColor: '#DC2626' },
  { id: 'athletics', label: 'Athletics', side: 'RIGHT', image: '/images/sports/characters/athletics.png', accentColor: '#047857' },
  { id: 'kabaddi', label: 'Kabaddi', side: 'RIGHT', image: '/images/sports/characters/kabaddi.svg', accentColor: '#2563EB' },
  { id: 'kho-kho', label: 'Kho-Kho', side: 'RIGHT', image: '/images/sports/characters/kho-kho.svg', accentColor: '#7C3AED' },
];

export function SportGraffitiFigure({
  item,
}: {
  item: GraffitiFigureSpec;
}) {
  return (
    <div className="relative w-full h-full flex items-center justify-center">
      {/* Soft paper-tint backing plate ensures crisp line-art visibility in both Light Shades & Dark Navy */}
      <div
        className="w-full h-full rounded-2xl p-1.5 transition-all duration-300"
        style={{
          background: 'radial-gradient(circle, rgba(255,255,255,0.72) 0%, rgba(255,255,255,0.22) 70%, transparent 100%)',
        }}
      >
        <img
          src={item.image}
          alt={item.label}
          className="w-full h-full object-contain drop-shadow-[0_4px_10px_rgba(15,23,42,0.12)]"
          loading="lazy"
        />
      </div>
    </div>
  );
}
