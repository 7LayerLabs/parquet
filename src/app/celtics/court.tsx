"use client";

import { useState } from "react";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import baylorShots from "./baylor-plays.json";
import final from "./401909456.json";
import brooklyn from "./401910098.json";
import washington from "./401910107.json";

// ESPN event coordinates are in feet from the left sideline and the basket.
type Play = [period: number, clock: string, x: number, y: number, receiver: string, points: number, attempt: number];
const games = [
  { title:"Cup final", id:"401909456", score:"BOS 94 · SAS 84", date:"Dec 11", plays:final },
  { title:"Brooklyn", id:"401910098", score:"BOS 115 · BKN 105", date:"Dec 13", plays:brooklyn },
  { title:"Washington", id:"401910107", score:"BOS 134 · WAS 103", date:"Dec 14", plays:washington },
];

export function ShotChart({ white=false, baylor=false }: {white?: boolean; baylor?: boolean}) {
  const [match, setMatch] = useState(white || baylor ? 2 : 0);
  const [passes, setPasses] = useState(false);
  const [selected, setSelected] = useState(0);
  const game=games[match];
  const plays=((baylor?baylorShots:game.plays) as Play[]).filter(play=>!!play[4]===passes);
  const [quarter,clock,x,y,to,points,attempt] = plays[selected];
  const makes = plays.filter(p=>p[5]>0).length;
  const total = plays.reduce((sum,p)=>sum+p[5],0);
  const name = baylor ? "Scheierman" : white ? "White" : "Tatum";
  const step = (by:number)=>setSelected(n=>(n+by+plays.length)%plays.length);
  return <div className="courtPanel">
    <small>Shot chart · {game.date}</small>
    <h3>{baylor?"Baylor Scheierman":white ? "Derrick White" : "Jayson Tatum"}</h3>
    {!white && !baylor && <div className="switcher">{games.slice(0,2).map((g,i)=>
      <button key={g.id} aria-pressed={match===i} onClick={()=>{setMatch(i);setSelected(0)}}>{g.title}</button>)}</div>}
    <div className="row chartTabs">
      <button aria-pressed={!passes} onClick={()=>{setPasses(false);setSelected(0)}}>Shots</button>
      <button aria-pressed={passes} onClick={()=>{setPasses(true);setSelected(0)}}>Assists</button>
      <strong>{passes ? plays.length+" for "+total+" pts" : makes+" of "+plays.length}</strong>
    </div>
    <svg className="court" viewBox="-2 -7 54 40" role="img" aria-label={name+(passes?" assisted field goals":" shot locations")+" against "+game.title}>
      <defs><pattern id="boards" width="4" height="8" patternUnits="userSpaceOnUse"><path d="M0 0H4V8H0ZM0 4H2V0M2 4V8" fill="none" stroke="#ffffff0b" strokeWidth=".12"/></pattern></defs>
      <g stroke="#99b6a6" strokeWidth=".16" fill="none">
        <path d="M0 32V-5.25H50V32" fill="url(#boards)"/>
        <path d="M17 -5V13.75H33V-5" fill="#30ca8010"/>
        <circle cx="25" cy="13.75" r="6"/>
        <path d="M3 -5V8.95A23.75 23.75 0 0 0 47 8.95V-5M21 0a4 4 0 0 0 8 0M22 -1.25h6" />
        <circle cx="25" cy="0" r=".76" stroke="#ffa678" strokeWidth=".29"/>
      </g>
      {plays.map(([q,t,px,py,,value],i)=><g key={i} transform={"translate("+px+" "+py+")"} onClick={()=>setSelected(i)}>
        <title>{"Q"+q+" · "+t+" · "+(value ? value+" pts" : "Miss")}</title>
        {value ? <circle r=".81" fill="#3ced8a" stroke="#022e17" strokeWidth=".18"/> :
          <path d="M-.58 -.58  .58 .58M-.58 .58 .58 -.58" stroke="#ff917f" strokeWidth=".38" strokeLinecap="round"/>}
        <circle r="1.1" fill="transparent"/>
      </g>)}
      <circle cx={x} cy={y} r="1.52" fill="none" stroke="white" strokeWidth=".28" pointerEvents="none"/>
    </svg>
    <div className="row shotKey"><span>{passes?"● Assisted basket":"● Made"}</span>{!passes && <span>× Missed</span>}<b>{game.score}</b></div>
    <div className="playNav">
      <button aria-label="Previous play" onClick={()=>step(-1)}><ChevronLeft size={18}/></button>
      <div aria-live="polite">
        <small>Q{quarter} · {clock} · {selected+1}/{plays.length}</small>
        <p>{to || name} {points ? "made" : "missed"} a {attempt === 3 ? "three" : "two"}</p>
      </div>
      <button aria-label="Next play" onClick={()=>step(1)}><ChevronRight size={18}/></button>
    </div>
    <a className="more" href={"https://www.espn.com/nba/playbyplay/_/gameId/"+game.id} target="_blank" rel="noreferrer">ESPN play-by-play <ArrowUpRight size={14}/></a>
  </div>;
}
