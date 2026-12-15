"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { dateLabel } from "../day";
import bios from "./bios.json";
import stories from "./stories.json";
import players from "../players.json";
import schedule from "../schedule.json";
import summaries from "./archive.json";
import type { Recap } from "./recap";

const games=summaries as unknown as Record<string,Recap>;
const shortDay=(d:string)=>new Date(d).toLocaleDateString("en-US",{timeZone:"America/New_York",month:"short",day:"numeric"});

export function PlayerArchive({player,mode}:{player:typeof players[number];mode:number}) {
  const bio=bios[player.id as keyof typeof bios];
  const off=stories[player.id as keyof typeof stories];
  if(!bio||!off) return <p>There’s no career archive for this player yet.</p>;
  const records=schedule.games.flatMap(g=>{
    const row=games[g.id]?.lines[0].find(r=>r[0]===player.id);
    return row?[{g,row}]:[];
  }).reverse();
  const best=records.reduce((a,b)=>a.row[4]>=b.row[4]?a:b,records[0]);
  if(mode===2) return <div className="bioArchive">
    <small>Through {dateLabel} · Includes Cup final</small>
    {best&&<p>His biggest scoring night in the archive came against the {best.g.opponent}. He posted {best.row[4]} points in {best.row[3]} minutes on {shortDay(best.g.date)}.</p>}
    <div className="statScroll">
      <table><thead><tr>{["Game","Min","Pts","Reb","Ast","3PT"].map(c=><th key={c}>{c}</th>)}</tr></thead>
        <tbody>{records.map(({g,row})=><tr key={g.id}>
          <th><Link href={"/celtics/games?game="+g.id}>{shortDay(g.date)} · {g.code} ↗</Link></th>
          {[row[3],row[4],row[5],row[6],row[8]].map((n,i)=><td key={i}>{n}</td>)}</tr>)}</tbody>
      </table>
    </div>
    <p className="meta">Select a game to replay the scoring and grade the team.</p>
  </div>;
  return <div className="bioArchive">
    <small>{bio.place} · {bio.height}{bio.college&&" · "+bio.college}</small>
    <h3>{off.title}</h3><p>{off.note}</p>
    <a className="more" href={off.url} target="_blank" rel="noreferrer">{off.credit} <ArrowUpRight size={15}/></a>
    <h3>Road to Boston</h3>
    <p>Draft · {bio.draft}</p>
    {bio.past.length?<div className="statScroll"><table>
      <thead><tr>{["Season","Club","GP","Min","Pts","Reb","Ast"].map(c=><th key={c}>{c}</th>)}</tr></thead>
      <tbody>{[...bio.past].reverse().map((row,i)=>
        <tr key={i}><th>{row[0]}</th>{row.slice(1).map((n,j)=><td key={j}>{n.endsWith("Totals")?"Total":n}</td>)}</tr>)}</tbody>
    </table></div>:<p>His first NBA season. Choose Game log to follow each appearance.</p>}
    <p className="meta">ESPN · Previous regular seasons · Per game</p>
  </div>;
}

const twoWay=[
  ["Devin Carter","Watch whether his defensive pressure turns into a controlled first pass. That’s a skill Boston could use without designing a play for him."],
  ["Dillon Mitchell","Count the cuts behind a help defender. Can Mitchell make a team pay for leaving him to double the ball?"],
  ["Amari Williams","Watch who gets the ball after a rebound. If he can hit a guard in stride, Boston can play faster without a smaller lineup."],
];
export function Maine({choose}:{choose:(name:string)=>void}) {
  return <div className="mainePanel sideline">
    <small>Portland · Tip-Off Tournament · Dec 12, 2026</small>
    <h2>One game off the pace</h2>
    <p>Greensboro and Maine were tied 13 times through three quarters. A 24–7 stretch helped Maine win 107–99 and move to 9–4. Caleb Grill scored 25 and Hayden Gray handed out 12 assists. One more win would put Maine level with Greensboro’s total that night.</p>
    <div className="gameFoot"><a href="https://maine.gleague.nba.com/news/game-recap-121226" target="_blank" rel="noreferrer">Maine recap ↗</a>
      <a href="https://maine.gleague.nba.com/news/roster-110326" target="_blank" rel="noreferrer">Opening roster ↗</a>
      <a href="https://maine.gleague.nba.com/schedule" target="_blank" rel="noreferrer">Watch Maine ↗</a></div>
    <div className="twoWay">{twoWay.map(([name,note])=><div key={name}><small>Two-way</small><h3>{name}</h3><p>{note}</p><button className="prior" onClick={()=>choose(name)}>Open profile →</button></div>)}</div>
    <details><summary>Maine’s opening-night squad</summary>
      <p><strong>Guards</strong> · Hayden Gray, Hank Morgan, Milos Uzan, D’Andre Davis, Logan Johnson and Devin Carter.</p>
      <p><strong>Forwards</strong> · Dillon Mitchell, Tucker DeVries, Josh Roberts, Gabe McGlothan and Caleb Grill.</p>
      <p><strong>Centers</strong> · Steven Jamerson II and Amari Williams.</p>
    </details>
  </div>;
}
