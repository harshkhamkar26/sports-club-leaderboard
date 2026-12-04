import React from 'react';
import Layout from '../../components/Layout';
import { getMaleRankings, getFemaleRankings, RankedStudent } from '@/lib/rankings';
import Avatar from '@/components/Avatar';
import Link from 'next/link';

export async function getServerSideProps(context: any) {
  const teamId = String(context.params?.id || 'varsity-squad');
  const isWomen = teamId.toLowerCase().includes('women');
  const list = isWomen ? await getFemaleRankings({}) : await getMaleRankings({});
  const teamRoster = list.slice(0, 6);
  const teamPoints = teamRoster.reduce((sum, s) => sum + s.totalPoints, 0);

  return {
    props: {
      teamId,
      categoryLabel: isWomen ? "Women's Squad" : "Men's Squad",
      teamRoster: JSON.parse(JSON.stringify(teamRoster)),
      teamPoints,
    },
  };
}

export default function TeamDetail({
  teamId,
  categoryLabel,
  teamRoster,
  teamPoints,
}: {
  teamId: string;
  categoryLabel: string;
  teamRoster: RankedStudent[];
  teamPoints: number;
}) {
  const teamName = teamId
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');

  return (
    <Layout title={`${teamName} — Squad Details | UAI Sports`}>
      <div className="flex flex-col flex-grow w-full max-w-[1280px] mx-auto px-4 md:px-10 pt-28 pb-16">
        <section className="relative rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 sm:p-10 mb-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-[var(--accent-gold)]">
              {categoryLabel}
            </span>
            <h1 className="font-display text-3xl sm:text-5xl font-black uppercase text-[var(--text-primary)] mt-1">
              {teamName}
            </h1>
          </div>
          <div className="flex gap-4">
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-5 py-3 text-center">
              <div className="font-display text-2xl font-black text-[var(--accent-gold)]">{teamPoints}</div>
              <div className="text-[10px] uppercase tracking-wider text-[var(--text-muted)]">Squad Points</div>
            </div>
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-5 py-3 text-center">
              <div className="font-display text-2xl font-black text-[var(--text-primary)]">{teamRoster.length}</div>
              <div className="text-[10px] uppercase tracking-wider text-[var(--text-muted)]">Athletes</div>
            </div>
          </div>
        </section>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {teamRoster.map((athlete) => (
            <Link
              key={athlete.id}
              href={`/athlete/${athlete.id}`}
              className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] hover:bg-[var(--bg-raised)] p-5 flex items-center gap-4 transition-colors"
            >
              <div className="w-14 h-14 rounded-full overflow-hidden border border-[var(--border-strong)] shrink-0">
                <Avatar photoUrl={athlete.photoUrl} name={athlete.name} className="w-full h-full object-cover" />
              </div>
              <div className="flex-grow min-w-0">
                <h3 className="font-bold text-base text-[var(--text-primary)] truncate">{athlete.name}</h3>
                <p className="text-xs text-[var(--text-muted)] truncate">{athlete.className}</p>
              </div>
              <div className="text-right shrink-0">
                <div className="font-mono font-bold text-lg text-[var(--accent-gold)]">{athlete.totalPoints}</div>
                <div className="text-[10px] uppercase text-[var(--text-muted)]">PTS</div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </Layout>
  );
}
