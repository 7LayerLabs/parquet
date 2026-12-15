import { ShotChart } from "../../court";
import { Chapters } from "../../reader";
import { ProspectDesk } from "../../draft-board";
import { PickSwap } from "../../insights";
import { GameCard } from "../../games";
import { getSeason } from "../../schedule";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, ChevronLeft } from "lucide-react";
import { notFound } from "next/navigation";
import { stories } from "../../stories";
import { Cards, Heading } from "../../cards";
import { Save } from "../../navigation";

type Params = {params: Promise<{slug: string}>};
async function resolveStory({params}: Params) {
  const {slug} = await params;
  const story = stories.find(s => s.slug === slug);
  if (!story) notFound();
  return story;
}
export async function generateMetadata(props: Params) {
  const story = await resolveStory(props);
  return { title: story.title, description: story.intro, openGraph: {images: ["/celtics/"+story.art+".webp"]} };
}

export default async function StoryPage(props: Params) {
  const story = await resolveStory(props);
  const others = stories.filter(s => s.slug !== story.slug);
  const topic = story.category.toLowerCase();
  const {games,offline} = await getSeason();
  const chapters = story.sections;
  const minutes = Math.max(1, Math.ceil(chapters.flat().join(" ").split(/\s+/).length/210));
  const court = ["the-tatum-effect","white-wizards", "four-fives-for-55"].includes(story.slug);
  const related = others.sort((a,b) => Number(b.category === story.category) - Number(a.category === story.category)).slice(0,3);
  return <div className="wrap reading">
    <article className="story">
      <div className="storyTop" data-art={story.art}>
        <div>
          <Link className="more" href={"/celtics/"+topic}><ChevronLeft size={17}/>{story.category}</Link>
          <h1>{story.title}</h1>
          <p className="lead">{story.intro}</p>
          <div className="byline"><Save story={story} /><span>Parquet Staff · {story.date} · {minutes} min read</span></div>
        </div>
        <Image src={"/celtics/"+(story.slug === "mckenney" ? "michigan" : story.art)+".webp"} width={835} height={469} unoptimized alt={story.art==="baylor"?"Illustration of Baylor Scheierman celebrating in Boston’s dark No. 55 uniform":""} priority/>
      </div>
      <div className="readingGrid">
        <Chapters titles={chapters.map(([name])=>name)}/>
        <div className="prose">
          {chapters.map(([name,body],i) => <section key={name} id={"chapter-"+i} tabIndex={-1}>
            <h2>{name}</h2>{body.split("\n\n").map((p,j)=><p key={j}>{p}</p>)}
            {story.slug==="four-fives-for-55"&&i===1&&<div className="fourFives">
              <small>From the bench · Dec 14</small>
              <div>{[["6","Offensive boards"],["8","Defensive boards"],["5","Assists"],["5","Made threes"]].map(([n,label])=><div key={label}><b>{n}</b>{label}</div>)}</div>
              <Link className="more" href="/celtics/games?game=401910107">Revisit the game <ArrowUpRight size={15}/></Link>
            </div>}
            {story.slug==="the-tatum-effect" && i===1 && <div className="pullStat">
              <small>Cup final · Shot attempts</small>
              <div><b>98</b> Boston<span>79 San Antonio</span></div>
              <div className="statBars"><i/><i/></div>
              <p>Boston got roughly five extra looks per quarter. That’s a lot of room for a cold shooter.</p>
            </div>}
          </section>)}
        </div>
        <aside className="readMore">
          <div className="stickyReader">
            {court ? <ShotChart baylor={story.slug==="four-fives-for-55"} white={story.slug==="white-wizards"}/> :
              story.slug==="brown-picks" ? <PickSwap /> :
              topic==="draft" ? <ProspectDesk compact/> :
              topic==="rumors" ? <div className="reportCard">
                <small>{story.label} · {story.date}</small>
                <h3>{story.slug==="anthony-davis" ? "One original report" : "What settled it"}</h3>
                <p>{story.slug==="anthony-davis" ? "Robbins and Aldridge linked Boston to Davis. The offer and asking price are unknown." : "Boston’s July announcement confirmed Philadelphia as Brown’s destination."}</p>
                <Link href="/celtics/rumors" className="more">Ferry’s rumor board <ArrowUpRight size={16}/></Link>
              </div> : <GameCard games={games} offline={offline}/>}
            <div className="sources">
              <small>Sources</small>
              {story.sources.map(([name,href]) => <a key={href} href={href} target="_blank" rel="noreferrer">{name} <ArrowUpRight size={15}/></a>)}
            </div>
          </div>
        </aside>
      </div>
    </article>
    <section className="block">
      <Heading link="news" text="View all">Keep reading</Heading>
      <Cards items={related}/>
    </section>
  </div>;
}
