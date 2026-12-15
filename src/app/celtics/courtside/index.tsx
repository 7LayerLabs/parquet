"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowUpRight, ChevronLeft, ChevronRight, RefreshCcw } from "lucide-react";
import type { Game } from "../schedule";
import { dateLabel } from "../day";
import { CommunityGame } from "../fans";
import archive from "./archive.json";
import { elapsed, period, summarize, swing, type Recap, type Point } from "./recap";
export { AnalyticsLab } from "./lab";

const book = archive as unknown as Record<string,Recap>;
const eastern={timeZone:"America/New_York"} as const;
const day=(g:Game)=>new Date(g.date).toLocaleDateString("en-US",{...eastern,month:"short",day:"numeric",weekday:"short"});
const tip=(g:Game)=>new Date(g.date).toLocaleTimeString("en-US",{...eastern,hour:"numeric",minute:"2-digit"})+" ET";
const gameName=(g:Game)=>day(g)+" · "+(g.home?"vs ":"at ")+g.opponent;
const score=(p:Point)=>p[2]+"–"+p[3];
const stamp=(p:Point)=>period(p[0])+" · "+p[1];
const navigate=(id:string)=>{
  if(location.protocol==="file:") return;
  const url=new URL(location.href);
  url.searchParams.set("game",id);
  window.history.replaceState(null,"",url);
};

export function GameCenter({games,offline}:{games:Game[];offline:boolean}) {
  const next=games.findIndex(g=>g.status!=="post");
  const initial=next<0?games.length-1:next;
  const [index,setIndex]=useState(initial);
  useEffect(()=>{
    function read(){
      const params=new URLSearchParams(location.protocol==="file:" ? location.hash.split("?")[1]||"" : location.search);
      const match=games.findIndex(g=>g.id===params.get("game"));
      if(match>=0) setIndex(match);
    }
    read();
    window.addEventListener("popstate",read);
    return ()=>window.removeEventListener("popstate",read);
  },[games]);
  function choose(n:number){setIndex(n);navigate(games[n].id)}
  const game=games[index];
  if(!game) return <p>Check back for the Boston schedule.</p>;
  const last=games.findLastIndex(g=>g.status==="post");
  const cup=games.findIndex(g=>g.cup);
  return <div className="sideline">
    <div className="gamePicker">
      <div>
        <button aria-label="Earlier game" onClick={()=>choose(index-1)} disabled={index===0}><ChevronLeft size={19}/></button>
        <select aria-label="Choose a Celtics game" value={index} onChange={e=>choose(Number(e.target.value))}>
          {games.map((g,i)=><option value={i} key={g.id}>{gameName(g)}{g.cup?" · Cup final":""}</option>)}
        </select>
        <button aria-label="Later game" onClick={()=>choose(index+1)} disabled={index===games.length-1}><ChevronRight size={19}/></button>
      </div>
      <div className="options">
        {last>=0&&<button aria-pressed={index===last} onClick={()=>choose(last)}>Last result</button>}
        {next>=0&&<button aria-pressed={index===next} onClick={()=>choose(next)}>{games[next].status==="in"?"Live":"Up next"}</button>}
        {cup>=0&&<button aria-pressed={index===cup} onClick={()=>choose(cup)}>Cup final</button>}
      </div>
    </div>
    <GameDesk key={game.id} g={game} offline={offline} history={games.slice(0,index).filter(x=>x.status==="post")} choose={id=>choose(games.findIndex(x=>x.id===id))}/>
  </div>;
}

function GameDesk({g,offline,history,choose}:{g:Game;offline:boolean;history:Game[];choose:(id:string)=>void}) {
  const [data,setData]=useState<Recap|undefined>(book[g.id]);
  const [refresh,setRefresh]=useState(0);
  const [message,setMessage]=useState("");
  const status=data?.status??g.status;
  const live=status==="in";
  const final=status==="post";
  const scores=data?.score??[g.bos,g.opp];
  const previous=history.filter(x=>x.code===g.code);
  const base="https://www.espn.com/nba/";
  useEffect(()=>{
    if(location.protocol==="file:" || (book[g.id] && !refresh))return;
    const controller=new AbortController();
    let timer=0;
    const check=async()=>{
      const started=Date.now()>=Date.parse(g.date)-15*60*1000;
      if(!refresh&&!started&&g.status==="pre"){
        timer=window.setTimeout(check,60000);return;
      }
      try {
        if(!document.hidden||refresh) {
          setMessage("Checking ESPN…");
          const response=await fetch("https://site.api.espn.com/apis/site/v2/sports/basketball/nba/summary?event="+g.id,
            {signal:AbortSignal.any([controller.signal,AbortSignal.timeout(9000)]),cache:"no-store"});
          if(!response.ok) throw Error();
          const fresh=summarize(await response.json());
          if(fresh.id!==g.id || fresh.score.some(n=>!Number.isFinite(n))) throw Error();
          if(controller.signal.aborted) return;
          setData(fresh);
          setMessage("ESPN · checked "+new Date().toLocaleTimeString("en-US",{...eastern,hour:"numeric",minute:"2-digit"})+" ET");
          if(fresh.status==="post") return;
        }
      } catch {
        if(controller.signal.aborted)return;
        setMessage("Refresh missed. Showing the last available score.");
        if(g.status==="post")return;
      }
      timer=window.setTimeout(check,30000);
    };
    void check();
    return ()=>{controller.abort();window.clearTimeout(timer)};
  },[g,refresh]);

  return <>
    <div className="scorePaper">
      <div className="gameLabel">{day(g)} · {g.cup?"NBA Cup final":g.home?"Home":"Away"} · {g.venue}{g.broadcast&&" · "+g.broadcast}</div>
      <div className="matchLine">
        <div><Image alt="" unoptimized src="/celtics/teams/bos.webp" width={68} height={68}/>Celtics</div>
        <div aria-live="polite"><small>{live?(data?.info||g.info):final?(data?.info||"Final"):"Tipoff"}</small>
          <h2>{final||live?scores.join(" – "):tip(g)}</h2></div>
        <div><Image alt="" unoptimized src={"/celtics/teams/"+g.code.toLowerCase()+".webp"} width={68} height={68}/>{g.opponent}</div>
      </div>
      {data&&data.quarters[0].length>0&&<table className="periods"><thead><tr><th>Team</th>{data.quarters[0].map((_,q)=><th key={q}>{period(q+1)}</th>)}<th>Total</th></tr></thead><tbody>
        {data.quarters.map((row,i)=><tr key={i}><th>{i?g.code:"BOS"}</th>{row.map((n,q)=><td key={q}>{n}</td>)}<th>{scores[i]}</th></tr>)}
      </tbody></table>}
      <div className="gameFoot">
        <span>{message||(book[g.id]?"ESPN · archived final":offline?"Saved schedule · "+dateLabel:"ESPN schedule")}</span>
        {!offline&&!final&&<button onClick={()=>setRefresh(n=>n+1)} disabled={message==="Checking ESPN…"}><RefreshCcw size={14}/>Refresh{live?" · every 30s":""}</button>}
        <a href={base+"game/_/gameId/"+g.id} target="_blank" rel="noreferrer">ESPN coverage <ArrowUpRight size={15}/></a>
      </div>
    </div>
    {data&&data.chart.length>0&&<Replay data={data} code={g.code}/>}
    {!final&&<Preview history={history} g={g} previous={previous} choose={choose}/>}
    {final&&(!data||!data.chart.length)&&<p className="gameNote">The full play log is unavailable here. <a href={base+"playbyplay/_/gameId/"+g.id} target="_blank" rel="noreferrer">Open ESPN play-by-play ↗</a></p>}
    <CommunityGame gameId={g.id}/>
    <Prediction g={g} status={status} scores={scores}/>
    {data&&data.lines[0].length>0&&<BoxTable data={data} opponent={g.opponent}/>}
    <div className="gameFoot">
      <Link href="/celtics/schedule">Full schedule</Link>
      <Link href="/celtics/analytics">Film room & rotations</Link>
      <a href={base+"boxscore/_/gameId/"+g.id} target="_blank" rel="noreferrer">Official ESPN box score <ArrowUpRight size={15}/></a>
    </div>
  </>;
}

function Preview({history,g,previous,choose}:{history:Game[];g:Game;previous:Game[];choose:(id:string)=>void}){
  const last=history.at(-1),recent=history.slice(-5),won=recent.filter(x=>x.bos>x.opp).length;
  const prior=previous.at(-1);
  const best=prior&&book[prior.id]?.lines[1]?.[0];
  return <div className="deskSplit">
    <div>
      <small>The matchup</small><h3>{prior?"What carries over?":"A clean slate"}</h3>
      <p>{best?best[1]+" had "+best[4]+" points the last time they met. Watch whether Boston sends a second defender early and which corner has to give help.":"Watch the first few screens. If Boston switches them, track which Celtic the "+g.opponent+" try to pull into the next one."}</p>
      {previous.slice(-4).map(m=><button className="prior" key={m.id} onClick={()=>choose(m.id)}>{day(m)} · {m.bos>m.opp?"W":"L"} {m.bos}–{m.opp} · Replay →</button>)}
    </div>
    <div>
      <small>Boston’s run-in</small>
      {last?<><h3>{won}–{recent.length-won} over the last {recent.length}</h3><p>Including all completed games. Boston scored {(recent.reduce((s,m)=>s+m.bos,0)/recent.length).toFixed(1)} a night and gave up {(recent.reduce((s,m)=>s+m.opp,0)/recent.length).toFixed(1)}.</p>
      <button className="prior" onClick={()=>choose(last.id)}>Revisit the {last.opponent} game →</button></>:<p>New season. Start with how the bench handles the first change of personnel.</p>}
      <a className="more" href="https://www.espn.com/nba/team/injuries/_/name/bos" target="_blank" rel="noreferrer">Boston availability <ArrowUpRight size={14}/></a>
    </div>
  </div>;
}

function Replay({data,code}:{data:Recap;code:string}) {
  const chart=data.chart;
  const home=data.score[0]>=data.score[1];
  const key=swing(chart,home);
  const [cursor,setCursor]=useState<number|null>(null);
  const active=Math.min(cursor??(data.status==="post"?key.to:chart.length-1),chart.length-1);
  const now=chart[active], before=chart[active-1];
  const max=Math.max(4,...chart.map(p=>Math.abs(p[2]-p[3])));
  const full=2880+Math.max(0,chart[chart.length-1][0]-4)*300;
  const x=(p:Point)=>elapsed(p)/full*640;
  const y=(p:Point)=>80-(p[2]-p[3])/max*68;
  const scorer=data.lines.flat().find(line=>line[0]===now[4]);
  const points=now[2]+now[3]-(before?before[2]+before[3]:0);
  const start=chart[key.from], end=key.after;
  const us=end[2]-key.before[2],them=end[3]-key.before[3];
  return <div className="deskSplit replay">
    <div>
      <small>{data.status==="post"?"Turning point":"Biggest swing so far"}</small>
      <h3>{home?"Boston":code} went {home?us:them}–{home?them:us}</h3>
      <p>{stamp(start)} to {end[1]}. The score moved from {score(key.before)} to {score(end)}, Boston listed first.</p>
      <p className="method">The {data.status==="post"?"winner’s":"leader’s"} biggest gain in a rolling four-minute window within a period. Times mark the first and last scores.</p>
      <button className="prior" onClick={()=>setCursor(key.from)}>Start at the first basket →</button>
    </div>
    <div className="chartArea">
      <div className="row"><small>Boston leads</small><span>{code} leads</span></div>
      <svg viewBox="0 0 640 160" role="img" aria-label="Boston’s lead above the midline, deficits below">
        <rect x={x(start)} y="0" width={Math.max(4,x(end)-x(start))} height="160" fill="#dce4c119"/>
        {[720,1440,2160,2880].map(q=><path key={q} d={"M"+q/full*640+" 0v160"} stroke="#ffffff26" strokeDasharray="4 5"/>)}
        <path d="M0 80H640" stroke="#b1beb3"/>
        <path d={"M0 80"+chart.map(p=>" H"+x(p)+" V"+y(p)).join("")} fill="none" stroke="#51e29e" strokeWidth="2.6"/>
        <path d={"M"+x(now)+" 0v160"} stroke="white" strokeWidth="1.5"/>
        <circle cx={x(now)} cy={y(now)} r="6" fill="#fff"/>
      </svg>
      <input aria-label="Step through scoring plays" type="range" min={0} max={chart.length-1} value={active} onChange={e=>setCursor(Number(e.target.value))}/>
      <div className="scoreStep">
        <button aria-label="Previous score" disabled={!active} onClick={()=>setCursor(active-1)}><ChevronLeft size={17}/></button>
        <div aria-live="polite">{stamp(now)} · BOS {score(now)} {code}<br/><strong>{scorer?.[1]||"Score change"} · {points>0?"+"+points:points}</strong></div>
        <button aria-label="Next score" disabled={active===chart.length-1} onClick={()=>setCursor(active+1)}><ChevronRight size={17}/></button>
      </div>
      {data.status==="in"&&<button className="prior" onClick={()=>setCursor(null)}>Follow live</button>}
    </div>
  </div>;
}

function Prediction({g,status,scores}:{g:Game;status:string;scores:number[]}) {
  const key="parquet.pick."+g.id;
  const [pick,setPick]=useState<number[]>();
  const [locked,setLocked]=useState(false);
  const [error,setError]=useState("");
  useEffect(()=>{
    const load=()=>{
      try {
        const value=JSON.parse(localStorage.getItem(key)||"null");
        if(Array.isArray(value)&&value.length===2&&value.every(Number.isInteger))setPick(value);
      }catch{}
      setLocked(Date.now()>=Date.parse(g.date));
    };
    const timer=setTimeout(load,0);
    const tick=setInterval(()=>setLocked(Date.now()>=Date.parse(g.date)),10000);
    return ()=>{clearTimeout(timer);clearInterval(tick)};
  },[g.date,key]);
  if(pick) {
    const result=status==="post"?scores[0]===pick[0]&&scores[1]===pick[1]?"Exact score!":(scores[0]>scores[1])===(pick[0]>pick[1])?"You picked the winner.":"Missed this one.":"Locked on this device.";
    return <p className="scorePick">Your call · BOS {pick[0]}–{pick[1]} {g.code} · {result}</p>;
  }
  if(status!=="pre"||locked)return null;
  return <form className="scorePick" onSubmit={event=>{
    event.preventDefault();
    if(Date.now()>=Date.parse(g.date)){setLocked(true);return}
    const form=new FormData(event.currentTarget);
    const scores=[Number(form.get("bos")),Number(form.get("opp"))];
    if(scores[0]===scores[1]){setError("Pick a winner. Include overtime if needed.");return}
    try{localStorage.setItem(key,JSON.stringify(scores));setPick(scores)}catch{setError("Allow local storage to save a prediction.")}
  }}>
    <strong>Call the final score</strong>
    <label>BOS<input name="bos" type="number" min="1" max="299" required /></label>
    <label>{g.code}<input name="opp" type="number" min="1" max="299" required/></label>
    <button>Lock on this device</button>
    {error&&<span role="alert">{error}</span>}
  </form>;
}

function BoxTable({data,opponent}:{data:Recap;opponent:string}){
  const [team,setTeam]=useState(0);
  const [grades,update]=useState<Record<string,string>>({});
  const [message,setMessage]=useState("Your grades save on this device.");
  const key="parquet.grades."+data.id;
  useEffect(()=>{
    const timer=setTimeout(()=>{
      try {
        const saved=JSON.parse(localStorage.getItem(key)||"{}");
        if(saved&&typeof saved==="object") update(saved);
      }catch{}
    },0);
    return ()=>clearTimeout(timer);
  },[key]);
  const rate=(id:string,name:string)=><select value={grades[id]||""} aria-label={"Grade "+name} onChange={event=>{
    const changed={...grades,[id]:event.target.value};
    update(changed);
    try{localStorage.setItem(key,JSON.stringify(changed));setMessage("Saved on this device.")}catch{setMessage("Local storage unavailable. Grades last until you leave this game.")}
  }}>
    <option value="">–</option>{["A","B","C","D","F"].map(g=><option key={g}>{g}</option>)}
  </select>;
  const canGrade=!team&&data.status==="post";
  const facts:[string,number[]][]=[["Paint points",data.paint],["Transition points",data.fast],["Offensive boards",data.second],["Turnovers",data.giveaways]];
  return <section className="scoreBox">
    <div className="row"><h2>{canGrade?"Grade the Celtics":"Box score"}</h2>
      <div className="options">{["Celtics",opponent].map((name,i)=><button key={name} aria-pressed={team===i} onClick={()=>setTeam(i)}>{name}</button>)}</div></div>
    <div className="factRow">{facts.map(([label,v])=>Math.min(...v)>=0&&<div key={label}>{label}<strong>{v[team]} <span>to {v[1-team]}</span></strong></div>)}</div>
    <div className="statScroll"><table>
      <thead><tr><th>Player</th>{canGrade&&<th>Grade</th>}{["Pts","Reb","Ast","Min","FG","3PT","+/-"].map(t=><th key={t}>{t}</th>)}</tr></thead>
      <tbody>{data.lines[team].map(([id,name,starter,min,pts,reb,ast,fg,threes,diff])=><tr key={id}>
        <th>{name}{starter?" *":""}</th>
        {canGrade&&<td>{rate(id,name)}</td>}
        {[pts,reb,ast,min,fg,threes,diff].map((v,i)=><td key={i}>{v}</td>)}
      </tr>)}</tbody>
    </table></div>
    <div className="gameFoot"><span>* Starter · ESPN</span>
      {canGrade&&<><label>Coaching staff {rate("coach","coaching staff")}</label><span role="status">{message}</span></>}
    </div>
  </section>;
}
