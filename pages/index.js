import Head from 'next/head';
import ScrollStory from '../components/ScrollStory';
import Planner from '../components/Planner';

export default function Home() {
  return (
    <>
      <Head>
        <title>Shree Shyam Events</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="description" content="Shree Shyam Events: wedding and celebration setups. Haldi, Mehandi, Sangeet, Reception. Call 8319337063." />
      </Head>
      <ScrollStory />
      <Planner />
    </>
  );
}
