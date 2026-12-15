import { notFound } from "next/navigation";
import { Cards } from "../cards";
import { stories } from "../stories";
import { PickSwap, StatStory } from "../insights";
import { Schedule, TeamForm } from "../games";
import { getSeason } from "../schedule";
import { Roster } from "../roster";
import { MockBoard, ProspectDesk } from "../draft-board";
import { RumorBoard } from "../notebook";
import { Payroll } from "../payroll";

import { Fans } from "../fans";
import { Daily } from "../daily";
import { AskFerry } from "../ask";
import { History, Culture } from "../heritage";
import { WarRoom, DraftExtras } from "../office";
import { GameCenter, AnalyticsLab } from "../courtside";
import { RumorFile } from "../rumor-file";
import edition from "../edition.json";

const headings: Record<string,string> = {
  fans:"Fan section", games:"Game center", "war-room":"War room", morning:"Morning shootaround",
  culture:"Beyond the parquet", history:"The banner room", ferry:"Ask Ferry",
  news: "All stories", rumors: "Rumors", draft: "Draft room", analytics: "Analytics", schedule: "Schedule", roster: "The roster",
};
type Params = {searchParams:Promise<{q?:string|string[]}>; params: Promise<{section: string}>};

export async function generateMetadata({params}: Params) {
  return { title: headings[(await params).section] };
}

export default async function Section({params,searchParams}: Params) {
  const {section} = await params;
  if (!Object.hasOwn(headings, section)) notFound();
  const q=section==="ferry"?(await searchParams).q:undefined;
  const items = stories.filter(s => section === "news" || s.category.toLowerCase() === section);
  const season = await getSeason();
  return <div className="wrap inside">
    <small>Boston Celtics / 2026–27</small>
    <h1>{headings[section]}</h1>
    {section==="morning"&&<Daily/>}
    {section==="games"&&<GameCenter games={season.games} offline={season.offline}/>}
    {section==="fans"&&<Fans games={season.games}/>}
    {section==="ferry"&&<AskFerry initial={typeof q==="string"?q.trim().slice(0,140):""}/>}
    {section==="history"&&<History/>}
    {section==="culture"&&<Culture/>}
    {section==="war-room"&&<WarRoom/>}
    {section === "analytics" && <><TeamForm games={season.games} offline={season.offline} /><StatStory /><AnalyticsLab/></>}
    {section === "roster" && <Roster />}
    {section === "draft" && <><ProspectDesk/><DraftExtras/><MockBoard/><PickSwap /></>}
    {section === "rumors" && <p className="lead">Who said it, what’s confirmed and what it would cost Boston.</p>}
    {section === "rumors" && <><RumorFile/><Payroll/><RumorBoard/></>}
    {section === "schedule" ? <>
      <p className="lead">Boston {season.record} · All times Eastern · Open a matchup in Game Center.
        {season.offline && " Showing the schedule saved on "+edition.date+"."}</p>
      <Schedule games={season.games}/>
    </> : items.length > 0 && <Cards items={items} />}
  </div>;
}
