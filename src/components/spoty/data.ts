export interface SportyProfile {
  name: string;
  className: string;
  sport: string;
  events: number;
  podiums: number;
  golds: number;
  silver: number;
  bronze: number;
  totalPoints: number;
  championships: number;
  photoUrl: string;
}

export type Category = 'sportsman' | 'sportswoman';

export const PLACEHOLDER_IMAGES: Record<Category, string> = {
  sportsman:
    'https://images.unsplash.com/photo-1552674605-db6ffd4facb5?q=80&w=1200&auto=format&fit=crop',
  sportswoman:
    'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?q=80&w=1200&auto=format&fit=crop',
};

export function buildSportyProfile(category: Category, athlete: any): SportyProfile {
  const medals = athlete?.medals || { gold: 0, silver: 0, bronze: 0 };
  const events = athlete?.eventsCount ?? 0;
  const podiums = medals.gold + medals.silver + medals.bronze;
  const sport = athlete?.sport?.name || (category === 'sportsman' ? 'Badminton & Multi-Sport' : 'Badminton & Multi-Sport');

  return {
    name: athlete?.name || 'Athlete Name',
    className: athlete?.className || 'Universal AI University',
    sport,
    events,
    podiums,
    golds: medals.gold,
    silver: medals.silver,
    bronze: medals.bronze,
    totalPoints: athlete?.totalPoints ?? 0,
    championships: 0,
    photoUrl: athlete?.photoUrl || PLACEHOLDER_IMAGES[category],
  };
}

export interface ChampionMoment {
  label: string;
  meta: string;
  milestone?: boolean;
}

export function buildSportyMoments(athlete: any): ChampionMoment[] {
  const events = athlete?.eventsCount ?? 0;
  const medals = athlete?.medals || { gold: 0, silver: 0, bronze: 0 };

  return [
    { label: 'Shuttle Showdown', meta: 'Singles & Doubles Championship Rounds' },
    {
      label: 'Carnival Arena',
      meta: `${medals.gold + medals.silver} podium finishes recorded`,
    },
    { label: 'Varsity Season', meta: `${events} championship sub-events entered` },
    {
      label: 'Sporty 2026–27',
      meta: 'Category Trophy Contender',
      milestone: true,
    },
  ];
}
