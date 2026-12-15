"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import players from "../players.json";
import schedule from "../schedule.json";
import units from "./units.json";
import archive from "./archive.json";
import type {Recap} from "./recap";

const scripts = [
  {name:"The short roll",steps:[
    ["Bring up the big","White starts above the arc. Queta runs up from the paint to screen. Watch the defender guarding the far corner.",[270,225,355,100,41,39,459,40,95,184],[262,194,333,80,74,61,420,58,130,171],0],
    ["Draw the second defender","White comes left. Both defenders follow him. Queta slips to the foul line and Boston has a four-on-three if White gets the ball out.",[161,201,261,119,41,39,459,40,95,160],[183,174,204,192,66,62,348,61,112,130],0],
    ["Make the corner choose","White finds Queta. If the right corner defender steps toward the rim, the corner opens. If he stays home, Queta can go straight to the basket.",[144,194,256,108,41,39,459,40,95,160],[166,173,189,180,77,54,287,58,116,131],1],
    ["Beat the closeout","The corner defender helped. Queta sends it out to Hauser before the defense can switch back. Watch his feet on the catch.",[144,194,256,107,41,39,459,40,95,160],[166,170,206,148,77,54,357,62,116,131],3],
  ]},
  {name:"The back cut",steps:[
    ["Park a shooter","Tatum starts on the left wing with the ball. White occupies the top of the floor and Walsh waits deep on the other side.",[267,226,330,90,80,160,459,40,42,39],[260,193,308,70,119,146,415,59,76,53],2],
    ["Watch the help","Tatum drives to his right. The defender in the opposite corner is looking at Tatum. For a moment he cannot see Walsh behind him.",[286,222,329,144,180,113,455,40,42,39],[252,197,310,108,151,136,308,71,76,53],2],
    ["Slip along the baseline","Walsh cuts behind the help. Queta stays high so his defender has to cover more ground to get back to the rim.",[286,222,329,145,179,89,300,32,42,39],[252,196,308,113,149,111,257,83,76,53],2],
    ["Pass through the gap","Tatum gets the ball to Walsh. The important read came before the pass, the instant that corner defender turned his head.",[286,222,329,145,179,88,255,33,42,39],[252,196,308,113,149,111,245,71,76,53],3],
  ]},
] as const;
const names=[["White","Queta","Tatum","Hauser","George"],["White","Queta","Tatum","Walsh","George"]];
const jerseys=[["9","88","0","30","13"],["9","88","0","27","13"]];
function Film(){
  const [scene,setScene]=useState(0);
  const [frame,setFrame]=useState(0);
  const script=scripts[scene];
  const [title,body,attack,defense,ball]=script.steps[frame];
  return <section className="labSection">
    <div className="row"><h2>Film room</h2><div className="options">{scripts.map((s,i)=>
      <button key={s.name} aria-pressed={scene===i} onClick={()=>{setScene(i);setFrame(0)}}>{s.name}</button>)}</div></div>
    <div className="deskSplit">
      <div className="coachCourt">
        <svg role="img" aria-label={title+". "+names[scene][ball]+" has the ball."} viewBox="0 0 500 265">
          <g fill="none" stroke="#97b5a4" strokeWidth="1.5">
            <path d="M9 258V10H491V258M170 10V168H330V10M45 10V90Q250 400 455 90V10M225 27H275"/>
            <circle cx="250" cy="168" r="48"/><circle cx="250" cy="36" r="8"/>
          </g>
          {names[scene].map((name,i)=><g key={name}>
            <circle cx={defense[2*i]} cy={defense[2*i+1]} r="12" fill="#b1b9b4" stroke="#18231e" strokeWidth="3"/>
            <circle cx={attack[2*i]} cy={attack[2*i+1]} r="17" fill="#3ced8a" stroke="#102d1b" strokeWidth="2"/>
            <text x={attack[2*i]} y={attack[2*i+1]+6} fontSize="16" fontWeight="800" fill="#08180f" textAnchor="middle">{jerseys[scene][i]}</text>
          </g>)}
          <circle cx={attack[ball*2]+16} cy={attack[ball*2+1]+12} r="8" fill="#ff9854" stroke="#512d13" strokeWidth="2"/>
        </svg>
        <span>Illustrated set · Boston in green · Defense in gray</span>
      </div>
      <div aria-live="polite">
        <small>Step {frame+1} of {script.steps.length} · Ball with {names[scene][ball]}</small>
        <h3>{title}</h3><p>{body}</p>
        <div className="filmControls">
          <button aria-label="Previous step" disabled={!frame} onClick={()=>setFrame(frame-1)}><ChevronLeft size={16}/></button>
          <button onClick={()=>setFrame((frame+1)%script.steps.length)}>{frame===script.steps.length-1?"Replay":"Next read"}<ChevronRight size={16}/></button>
        </div>
        <p className="method">Teaching diagram. For recorded events, try the <Link href="/celtics/story/the-tatum-effect">Cup final shot chart</Link>.</p>
      </div>
    </div>
  </section>;
}

const presets=Object.keys(units.units).slice(0,6);
const starters=[36,34,27,34,25,21,18,13,14,18];
function Rotation(){
  const [selected,setSelected]=useState(presets[0].split("-"));
  const [minutes,setMinutes]=useState(players.map((_,i)=>starters[i]||0));
  const [more,toggle]=useState(false);
  const left=240-minutes.reduce((a,b)=>a+b,0);
  const key=[...selected].sort().join("-");
  const unit=units.units[key as keyof typeof units.units];
  const picked=players.filter(p=>selected.includes(p.num));
  return <section className="labSection">
    <div className="row"><h2>Rotation lab</h2><small>December 14 sample</small></div>
    <div className="deskSplit">
      <div>
        <small>Pick your closing five</small>
        <h3>{picked.length===5?"Would you close with this group?":"Choose "+(5-picked.length)+" more"}</h3>
        <p>Tap a selected name to open a spot. Try a unit from the play log or build your own.</p>
        <select aria-label="Load a lineup" value={presets.includes(key)?key:""} onChange={e=>setSelected(e.target.value.split("-"))}>
          <option disabled value="">Your lineup</option>
          {presets.map((k,i)=><option key={k} value={k}>Unit {i+1} · {k.split("-").map(n=>"#"+n).join(" · ")}</option>)}
        </select>
        <div className="unitList">{players.map(p=><button key={p.id} aria-pressed={selected.includes(p.num)}
          disabled={picked.length===5&&!selected.includes(p.num)}
          onClick={()=>setSelected(selected.includes(p.num)?selected.filter(n=>n!==p.num):[...selected,p.num])}>
          <span>#{p.num}</span> {p.name}</button>)}</div>
        <div className="verdict" aria-live="polite">
          {picked.length<5?<strong>{picked.length} of 5 spots filled</strong>:unit?
            <><strong>{unit[1]>0?"+":""}{unit[1]} points in {(unit[0]/60).toFixed(1)} minutes</strong><p>Boston’s scoring margin with these five on the floor across {unit[2]} {unit[2]===1?"game":"games"}. A handful of baskets can swing that number.</p></>:
            <strong>No shared minutes in this sample.</strong>}
          {picked.length===5&&<p>{!picked.some(p=>["88","52","4"].includes(p.num))?"With the regular centers off, who boxes out on a switch?":!picked.some(p=>["0","9","11","45"].includes(p.num))?"Who can organize the offense under full-court pressure?":"Watch whether the screen draws help and who covers the rim when the big steps out."}</p>}
        </div>
      </div>
      <div>
        <small>Your minute budget · 48 × 5</small>
        <h3 aria-live="polite">{left===0?"All 240 minutes assigned":left>0?left+" minutes to give":(-left)+" minutes over"}</h3>
        <p>Redistribute minutes for a regulation game. The starting values are an example rotation.</p>
        {players.map((p,i)=>i<10||more||minutes[i]>0?<label className="minute" key={p.id}>
          <span>{p.name}</span><input type="range" min="0" max="48" value={minutes[i]} onChange={e=>setMinutes(minutes.map((v,j)=>i===j?Number(e.target.value):v))}/><b>{minutes[i]}</b>
        </label>:null)}
        <div className="gameFoot"><button onClick={()=>toggle(!more)}>{more?"Hide unused reserves":"All 17 players"}</button>
          <button onClick={()=>setMinutes(players.map((_,i)=>starters[i]||0))}>Reset minutes</button></div>
      </div>
    </div>
    <details><summary>Where the minutes came from</summary>
      <p>We started each game with ESPN’s starting five and applied every substitution in order. Only {units.count} of the first 26 regular-season games matched the box score for every player’s plus/minus and came within one minute of each player’s playing time. The sample excludes the others and the Cup final. Each unit’s margin covers all its minutes, including earlier quarters.</p>
      <div className="gameFoot">{units.ids.map(id=><Link key={id} href={"/celtics/games?game="+id}>{schedule.games.find(g=>g.id===id)?.code} ↗</Link>)}</div>
    </details>
  </section>;
}

function SinceWhen(){
  const [value,setValue]=useState(30);
  const [column,setColumn]=useState<4|5|6>(4);
  const [player,setPlayer]=useState("");
  const book=archive as unknown as Record<string,Recap>;
  const results=schedule.games.flatMap(g=>g.cup?[]:(book[g.id]?.lines[0]||[])
    .filter(row=>(!player||player===row[0])&&row[column]>=value).map(row=>({g,row}))).reverse();
  return <section className="labSection sinceWhen">
    <h2>Since when?</h2>
    <p>Search this season’s Boston regular-season box scores. Choose a minimum and see each night someone got there.</p>
    <div className="sinceFilters">
      <select aria-label="Find performances by player" value={player} onChange={e=>setPlayer(e.target.value)}>
        <option value="">Any Celtic</option>{players.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}
      </select>
      <select aria-label="Statistic" value={column} onChange={e=>{const n=Number(e.target.value) as 4|5|6;setColumn(n);setValue(n===4?30:10)}}>
        <option value={4}>Points</option><option value={5}>Rebounds</option><option value={6}>Assists</option>
      </select>
      <label>At least <input type="number" min={1} max={100} value={value||""} onChange={e=>setValue(Math.max(0,Math.min(100,Math.floor(Number(e.target.value)))))}/></label>
    </div>
    <p aria-live="polite">{!value?"Enter a minimum.":results.length?results.length+" qualifying performances, newest first.":"Nobody reached that mark in the available games."}</p>
    {value>0&&<div className="statScroll">{results.map(({g,row})=><Link key={g.id+row[0]} href={"/celtics/games?game="+g.id}>
      <span>{new Date(g.date).toLocaleDateString("en-US",{timeZone:"America/New_York",month:"short",day:"numeric"})} · {g.code}</span>
      <strong>{row[1]}</strong><span>{row[column]} ↗</span>
    </Link>)}</div>}
  </section>;
}
export function AnalyticsLab(){
  return <div className="sideline"><Film/><Rotation/><SinceWhen/></div>;
}
