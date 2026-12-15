import { ArrowUpRight, ArrowRight, MapPinned, Trophy, ClipboardList, MessagesSquare } from "lucide-react";
import Link from "next/link";
import edition from "./edition.json";
import scout from "./daily.json";
import {dateLabel,stamp} from "./day";
import { Debate } from "./fans";

const bos=scout.east.find(t=>t.code==="BOS")!;
function rooting(away:string,home:string){
  if([away,home].includes("BOS")) return "Boston. Always.";
  const east=scout.east.filter(t=>t.code===away||t.code===home).sort((a,b)=>Math.abs(bos.rank-a.rank)-Math.abs(bos.rank-b.rank));
  if(!east.length)return "Two West teams. No direct effect on Boston’s place in the East.";
  const rival=east[0];
  const cheer=rival.code===away?home:away;
  return "Lean "+cheer+". A loss for "+rival.team+" would help Boston in the East. "+rival.code+" sits at No. "+rival.rank+".";
}
export function Explore(){
  return <section className="block explore">
    {([
      ["history",Trophy,"The banner room","Explore the road to every title."],
      ["culture",MapPinned,"Beyond the parquet","Find your people and plan a Garden trip."],
      ["fans",MessagesSquare,"Fan section","Pick a winner and see the standings."],
      ["morning",ClipboardList,"Morning shootaround","Five notes and tonight’s rooting guide."],
    ] as const).map(([key,Icon,title,line])=><Link key={key} href={"/celtics/"+key}>
      <Icon size={23}/><h2>{title}</h2><p>{line}</p><ArrowUpRight size={15}/></Link>)}
  </section>
}
export function Daily(){
  return <>
    <p className="lead">{dateLabel} · Checked at {stamp(scout.checked)} · Boston {scout.record} · No. {bos.rank} in the East</p>
    <div className="briefGrid">
      <div><div className="briefLead"><small>Ferry’s five</small><h2>{edition.title}</h2></div>
        {edition.notes.map((note,i)=><article className="bulletin" key={note.label}>
          <span>0{i+1}</span>
          <div><h3>{note.label}</h3><p>{note.text}</p>
          <a className="more" href={note.href} target="_blank" rel="noreferrer">{note.source}<ArrowUpRight size={14}/></a></div>
        </article>)}
        <div className="rooting">
          <small>{dateLabel} · All times Eastern</small>
          <h2>Who are we rooting for?</h2>
          <p>Our picks favor Boston’s place in the East. When two East teams play, we root against the one closest to Boston in the standings.</p>
          {scout.board.length?scout.board.map(g=><a key={g.id} href={"https://www.espn.com/nba/game/_/gameId/"+g.id} target="_blank" rel="noreferrer">
            <strong>{g.away} at {g.home}<span>{stamp(g.date)}</span></strong><p>{rooting(g.away,g.home)}</p>
          </a>):<p>No NBA games on the slate.</p>}
        </div>
      </div>
      <aside>
        <div className="health">
          <small>Latest availability</small>
          {scout.availability.map(p=><div key={p.name}><b>{p.name}</b><span>{p.status}</span><p>{new Date(p.updated).toLocaleDateString("en-US",{month:"short",day:"numeric",timeZone:"America/New_York"})} · {stamp(p.updated)}</p></div>)}
          {!scout.availability.length&&<p>No players in the latest feed. Check the official report before tip.</p>}
          <a className="more" target="_blank" rel="noreferrer" href="https://www.espn.com/nba/team/injuries/_/name/bos/boston-celtics">ESPN injury report <ArrowUpRight size={15}/></a>
        </div>
        <div className="east">
          <h2>Eastern conference</h2>
          <div><small>#</small><small>Team</small><small>W–L</small><small>Back</small><small>Run</small></div>
          {scout.east.map(t=><div key={t.code} className={t.code==="BOS"?"bostonRow":""}>
            <span>{t.rank}</span><b>{t.team}</b><span>{t.record}</span><span>{t.back}</span><span>{t.streak}</span></div>)}
          <a className="more" href="https://www.espn.com/nba/standings" target="_blank" rel="noreferrer">Standings via ESPN <ArrowUpRight size={15}/></a>
        </div>
        <Link href="/celtics/games" className="primary">Open Game Center <ArrowRight size={16}/></Link>
      </aside>
    </div>
    <Debate initial={edition.debate}/>
  </>;
}
