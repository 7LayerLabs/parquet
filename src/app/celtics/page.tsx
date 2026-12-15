import { Debate, FavoriteSpot } from "./fans";
import { Explore } from "./daily";
import edition from "./edition.json";
import Cover from "./cover";
import { AtAGlance, Morning } from "./notebook";
import { Cards, Heading } from "./cards";
import { ScoreStrip } from "./games";
import { StatStory } from "./insights";
import { getSeason } from "./schedule";
import { stories } from "./stories";

export default async function Home() {
  const {games, offline} = await getSeason();
  return (
    <>
      <ScoreStrip games={games} offline={offline}/>
      <div className="wrap">
        <div className="front">
          <Cover />
        </div>
        <div className="front second">
          <section>
            <Heading link="news" text="All stories">Around the Garden</Heading>
            <Cards items={stories.slice(4, 7)} />
          </section>
          <Morning />
        </div>
        <section className="block">
          <Heading link="analytics" text="All analytics">Beyond the box score</Heading>
          <StatStory />
        </section>
        <AtAGlance />
        <Explore/>
        <Debate initial={edition.debate}/>
        <FavoriteSpot/>
      </div>
    </>
  );
}
