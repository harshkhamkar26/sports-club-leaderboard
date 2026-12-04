import React, { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import Layout from '../components/Layout';
import { getMaleRankings, getFemaleRankings, RankedStudent } from '@/lib/rankings';
import Avatar from '@/components/Avatar';

export async function getServerSideProps() {
  const [men, women] = await Promise.all([getMaleRankings({}), getFemaleRankings({})]);
  return {
    props: {
      men: JSON.parse(JSON.stringify(men)),
      women: JSON.parse(JSON.stringify(women)),
    },
  };
}

function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);
  useEffect(() => {
    const handler = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(handler);
  }, [value, delay]);
  return debouncedValue;
}

export default function GlobalSearch({ men, women }: { men: RankedStudent[]; women: RankedStudent[] }) {
  const [searchQuery, setSearchQuery] = useState('');
  const debouncedSearchQuery = useDebounce(searchQuery, 250);

  const filterList = (list: RankedStudent[]) => {
    if (!debouncedSearchQuery.trim()) return [];
    const query = debouncedSearchQuery.toLowerCase();
    return list.filter(
      (athlete) =>
        athlete.name.toLowerCase().includes(query) ||
        athlete.rollNumber.toLowerCase().includes(query) ||
        athlete.className.toLowerCase().includes(query) ||
        (athlete.school?.name || '').toLowerCase().includes(query)
    );
  };

  const menResults = useMemo(() => filterList(men), [debouncedSearchQuery, men]);
  const womenResults = useMemo(() => filterList(women), [debouncedSearchQuery, women]);
  const totalResults = menResults.length + womenResults.length;

  return (
    <Layout title="Global Search — Men & Women Athletes | UAI Sports">
      <main className="flex-grow w-full max-w-[1280px] mx-auto px-4 md:px-10 pt-28 pb-20">
        <section className="mb-12 flex flex-col gap-6">
          <h1 className="font-display text-4xl md:text-6xl font-black uppercase text-[var(--text-primary)]">
            Search Athletes &amp; Schools
          </h1>

          <div className="relative w-full max-w-3xl">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <span className="material-symbols-outlined text-[var(--accent-blue)]">search</span>
            </div>
            <input
              className="block w-full pl-12 pr-10 py-4 bg-[var(--bg-input)] border-2 border-[var(--accent-blue-border)] rounded-xl text-base text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-gold)]"
              placeholder="Search athletes by name, student ID, class, or school..."
              type="text"
              name="global-search"
              autoComplete="off"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setSearchQuery('')}
                className="absolute inset-y-0 right-0 pr-4 flex items-center text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            )}
          </div>

          {debouncedSearchQuery && (
            <p className="text-sm text-[var(--text-secondary)]">
              Found <strong className="text-[var(--text-primary)]">{totalResults}</strong> results for &ldquo;{debouncedSearchQuery}&rdquo; (separated by Men&apos;s and Women&apos;s divisions)
            </p>
          )}
        </section>

        {!debouncedSearchQuery ? (
          <div className="py-20 text-center flex flex-col items-center">
            <span className="material-symbols-outlined text-6xl text-[var(--text-muted)] mb-4">search</span>
            <h2 className="font-display text-2xl font-bold uppercase text-[var(--text-primary)]">
              Search the Campus Directory
            </h2>
            <p className="text-[var(--text-muted)] mt-2 text-sm">
              Results are grouped into separate Men&apos;s Standings and Women&apos;s Standings divisions.
            </p>
          </div>
        ) : totalResults === 0 ? (
          <div className="py-20 text-center flex flex-col items-center">
            <span className="material-symbols-outlined text-6xl text-[var(--text-muted)] mb-4">person_search</span>
            <h2 className="font-display text-2xl font-bold uppercase text-[var(--text-primary)]">
              No matching athletes
            </h2>
          </div>
        ) : (
          <div className="space-y-12">
            {[
              { title: "Men's Division", items: menResults, accent: 'var(--accent-blue)' },
              { title: "Women's Division", items: womenResults, accent: 'var(--accent-gold)' },
            ].map(
              (group) =>
                group.items.length > 0 && (
                  <section key={group.title}>
                    <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3 mb-6">
                      <h2 className="font-display text-2xl font-black uppercase text-[var(--text-primary)]">
                        {group.title} ({group.items.length})
                      </h2>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
                      {group.items.slice(0, 24).map((athlete) => (
                        <Link
                          key={athlete.id}
                          href={`/athlete/${athlete.id}`}
                          className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] hover:bg-[var(--bg-raised)] overflow-hidden flex flex-col transition-colors"
                        >
                          <div className="p-4 flex items-center gap-3">
                            <Avatar photoUrl={athlete.photoUrl} name={athlete.name} className="h-12 w-12 rounded-xl shrink-0" />
                            <div className="min-w-0">
                              <span
                                className="font-mono text-[10px] font-bold uppercase"
                                style={{ color: group.accent }}
                              >
                                {group.title} #{athlete.categoryRank}
                              </span>
                              <h3 className="font-bold text-sm text-[var(--text-primary)] truncate">{athlete.name}</h3>
                              <p className="text-[11px] text-[var(--text-muted)] truncate">{athlete.school?.name}</p>
                            </div>
                          </div>
                          <div className="mt-auto px-4 py-3 border-t border-[var(--border-subtle)] bg-[var(--bg-input)] flex items-center justify-between text-xs font-mono">
                            <span className="text-[var(--text-secondary)]">
                              🥇{athlete.medals.gold} 🥈{athlete.medals.silver} 🥉{athlete.medals.bronze}
                            </span>
                            <span className="font-bold text-[var(--accent-gold)]">{athlete.totalPoints} PTS</span>
                          </div>
                        </Link>
                      ))}
                    </div>
                  </section>
                )
            )}
          </div>
        )}
      </main>
    </Layout>
  );
}
