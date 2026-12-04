import React from 'react';
import { SchoolsDrillDownView } from '@/pages/schools';
import { getSchoolsDrillDownSummary, SchoolsFullSummary } from '@/lib/tournamentEngine';
import { readSportsCatalogLive, readEventRecordsLive } from '@/lib/dataStore';

export async function getServerSideProps({ params }: any) {
  const { id } = params;
  const sports = readSportsCatalogLive();
  const events = readEventRecordsLive();
  const summary = getSchoolsDrillDownSummary(sports, events);

  const matched = summary.schools.find(
    (s) => s.code.toLowerCase() === String(id).toLowerCase() || s.name.toLowerCase() === String(id).toLowerCase()
  );

  if (!matched) {
    return { notFound: true };
  }

  return {
    props: {
      initialSummary: JSON.parse(JSON.stringify(summary)),
      selectedSchoolCode: matched.code,
    },
  };
}

export default function SchoolDetailRoute({
  initialSummary,
  selectedSchoolCode,
}: {
  initialSummary: SchoolsFullSummary;
  selectedSchoolCode: string;
}) {
  return (
    <SchoolsDrillDownView
      initialSummary={initialSummary}
      initialSelectedSchoolCode={selectedSchoolCode}
    />
  );
}
