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

const headings: Record<string,string> = {
  news: "All stories", rumors: "Rumors", draft: "Draft room", analytics: "Analytics", schedule: "Schedule", roster: "The roster",
};
type Params = {params: Promise<{section: string}>};

export async function generateMetadata({params}: Params) {
  return { title: headings[(await params).section] };
}

export default async function Section({params}: Params) {
  const {section} = await params;
  if (!Object.hasOwn(headings, section)) notFound();
  const items = stories.filter(s => section === "news" || s.category.toLowerCase() === section);
  const season = await getSeason();
  return <div className="wrap inside">
    <small>Boston Celtics / 2026–27</small>
    <h1>{headings[section]}</h1>
    {section === "analytics" && <><TeamForm games={season.games} offline={season.offline} /><StatStory /></>}
    {section === "roster" && <Roster />}
    {section === "draft" && <><ProspectDesk/><MockBoard/><PickSwap /></>}
    {section === "rumors" && <p className="lead">Who said it, what’s confirmed and what it would cost Boston.</p>}
    {section === "rumors" && <><Payroll/><RumorBoard/></>}
    {section === "schedule" ? <>
      <p className="lead">Boston {season.record} · All times Eastern · Select a game for ESPN coverage.
        {season.offline && " Showing the schedule saved on Dec 15, 2026."}</p>
      <Schedule games={season.games}/>
    </> : items.length > 0 && <Cards items={items} />}
  </div>;
}
