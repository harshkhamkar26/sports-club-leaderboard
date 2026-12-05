export const SCHOOL_CATALOG = [
  {
    name: 'School of Management PG',
    code: 'SOM-PG',
    short: 'Management (PG)',
    color: '#F59E0B',
  },
  {
    name: 'School of Management UG',
    code: 'SOM-UG',
    short: 'Management (UG)',
    color: '#EAB308',
  },
  {
    name: 'School of Music, Sound & Cinematics',
    code: 'SOMSC',
    short: 'Music & Sound',
    color: '#06B6D4',
  },
  {
    name: 'School of Liberal Arts, Behavioural and Social Sciences',
    code: 'SOLA',
    short: 'Liberal Arts',
    color: '#F97316',
  },
  {
    name: 'School of Design',
    code: 'SOD',
    short: 'School of Design',
    color: '#EC4899',
  },
  {
    name: 'School of AI & Future Technologies',
    code: 'SOAIF',
    short: 'School of AI',
    color: '#8B5CF6',
  },
] as const;

export function resolveSchoolMeta(schoolNameRaw: string) {
  const clean = String(schoolNameRaw || '').trim();
  const lower = clean.toLowerCase();
  const direct = SCHOOL_CATALOG.find(
    (s) =>
      s.name.toLowerCase() === lower ||
      s.code.toLowerCase() === lower ||
      s.short.toLowerCase() === lower
  );
  if (direct) return { ...direct };

  if (lower.includes('management') && lower.includes('pg')) return { ...SCHOOL_CATALOG[0] };
  if (lower.includes('management') && lower.includes('ug')) return { ...SCHOOL_CATALOG[1] };
  if (lower.includes('music') || lower.includes('sound')) return { ...SCHOOL_CATALOG[2] };
  if (lower.includes('liberal')) return { ...SCHOOL_CATALOG[3] };
  if (lower.includes('design')) return { ...SCHOOL_CATALOG[4] };
  if (lower.includes('ai') || lower.includes('future') || lower.includes('engineering')) {
    return { ...SCHOOL_CATALOG[5] };
  }

  return {
    name: clean || 'School of AI & Future Technologies',
    code: clean ? clean.slice(0, 6).toUpperCase().replace(/[^A-Z0-9]/g, '') || 'GEN' : 'SOAIF',
    short: clean || 'General',
    color: '#64748B',
  };
}
