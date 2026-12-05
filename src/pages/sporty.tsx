import Head from 'next/head';
import Layout from '@/components/Layout';
import SpotyPage from '@/components/spoty/SpotyPage';
import { getMaleRankings, getFemaleRankings } from '@/lib/rankings';

export async function getStaticProps() {
  try {
    const [maleRankings, femaleRankings] = await Promise.all([getMaleRankings(), getFemaleRankings()]);
    const topAthlete = maleRankings[0] || null;
    const secondAthlete = femaleRankings[0] || null;

    return {
      props: JSON.parse(JSON.stringify({ topAthlete, secondAthlete })),
      revalidate: 60,
    };
  } catch (error) {
    console.error('Failed to fetch rankings for Sporty:', error);
    return {
      props: { topAthlete: null, secondAthlete: null },
      revalidate: 60,
    };
  }
}

export default function SportyOfTheYear({
  topAthlete,
  secondAthlete,
}: {
  topAthlete: any;
  secondAthlete: any;
}) {
  return (
    <Layout
      title="Sporty of the Year 2026–2027 — UAi"
      description="Universal AI University Sporty of the Year — The Moment of Greatness celebrating our Men's and Women's Champions."
    >
      <Head>
        <meta property="og:title" content="Sporty 2026–2027 — Universal AI University" />
        <meta property="og:type" content="website" />
      </Head>
      <SpotyPage topAthlete={topAthlete} secondAthlete={secondAthlete} />
    </Layout>
  );
}
