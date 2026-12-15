"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cities, debates, gradeOptions, winOptions } from "./polls";
import schedule from "./schedule.json";
import type { Game } from "./schedule";
import players from "./players.json";
import edition from "./edition.json";
import { dateLabel } from "./day";

type Ballot = {mine:string; tally:Record<string,number>;closed?:boolean;local?:boolean};
type Profile = {alias:string;city:string;places:{city:string;n:number}[];history:{topic:string;choice:string}[];leaders:{alias:string;hits:number;total:number}[];local?:boolean};
const prefix="parquet.vote.";

async function seat(topic:string,body?:Record<string,string|boolean>) {
  if(location.protocol==="file:")return {local:true};
  const res=await fetch("/api/section?topic="+encodeURIComponent(topic),body?{
    method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({topic,...body}),
  }:{cache:"no-store"});
  if(!res.ok)throw Error();
  return await res.json();
}
function Poll({topic,choices,locked=false}:{topic:string;choices:string[];locked?:boolean}){
  const [result,set]=useState<Ballot>();
  const [busy,wait]=useState(false);
  const [error,warn]=useState("");
  useEffect(()=>{
    let current=true;
    seat(topic).then(data=>{
      if(current)set(data.local?{local:true,mine:localStorage.getItem(prefix+topic)||"",tally:{}}:data);
    }).catch(()=>{if(current)warn("Votes unavailable. Refresh to retry.")});
    return ()=>{current=false};
  },[topic]);
  async function vote(choice:string){
    wait(true);warn("");
    try {
      if(result?.local){localStorage.setItem(prefix+topic,choice);set({...result,mine:choice});}
      else {const next=await seat(topic,{choice});if(next.local)throw Error();set(next);}
      window.dispatchEvent(new Event("parquet-vote"));
    } catch {warn("Couldn’t record that pick. Reload for the latest ballot.");}
    finally{wait(false)}
  }
  const total=Object.values(result?.tally||{}).reduce((sum,n)=>sum+n,0);
  return <div className="ballot">
    {choices.map(choice=>{
      const n=result?.tally[choice]||0;
      return <button key={choice} disabled={!result||busy||locked||result.closed} aria-pressed={result?.mine===choice}
        onClick={()=>vote(choice)}><i style={{width:(total?n*100/total:0)+"%"}}/><strong>{choice}</strong>
        <span>{result?.mine===choice?"Your pick ":""}{total?Math.round(100*n/total)+"%":""}</span></button>
    })}
    <p aria-live="polite">{error||(!result?"Loading votes…":result.local?"Saved on this device only":(total+" fan "+(total===1?"vote":"votes")+(locked||result.closed?" · Closed":total?" · One per browser":" · Be first to vote")))}</p>
  </div>;
}

export function CommunityGame({gameId}:{gameId:string}){
  const game=schedule.games.find(g=>g.id===gameId);
  if(!game)return null;
  return <GameVote game={game} key={gameId}/>;
}
function GameVote({game}:{game:Game}){
  const [live,set]=useState(game);
  useEffect(()=>{
    if(game.status==="post"||location.protocol==="file:")return;
    const refresh=()=>fetch("/api/season").then(r=>r.json()).then(s=>set(s.games.find((g:Game)=>g.id===game.id)||game)).catch(()=>{});
    void refresh();
    const id=setInterval(refresh,60000);
    return ()=>clearInterval(id);
  },[game]);
  const done=live.status==="post";
  return <div className="gameVote">
    <small>Fan section · {game.opponent}</small>
    <h3>{done?"Grade the Celtics":"Who wins this one?"}</h3>
    <Poll key={String(done)} topic={(done?"grade-":"winner-")+game.id} choices={done?gradeOptions:winOptions} locked={live.status==="in"}/>
    <Link className="more" href="/celtics/fans">Your picks & standings <ArrowRight size={15}/></Link>
  </div>;
}

export function Debate({compact=false,initial=0}:{compact?:boolean;initial?:number}){
  const [index,select]=useState(initial);
  const d=debates[index];
  return <section className="debate">
    <div>
      <small>Ferry’s debate</small>
      <h2>{d.title}</h2>
      {!compact && <div className="sides"><p>{d.yes}</p><p>{d.no}</p></div>}
      <details><summary>Ferry’s call</summary><p>{d.take}</p>
        <Link className="more" href={"/celtics/story/"+d.story}>Read the case <ArrowRight size={15}/></Link></details>
    </div>
    <div>
      <Poll key={d.id} topic={d.id} choices={d.options}/>
      <button className="more" onClick={()=>select((index+1)%debates.length)}>Next debate <ArrowRight size={15}/></button>
    </div>
  </section>;
}

export function Fans({games}:{games:Game[]}){
  const [profile,set]=useState<Profile>();
  const [notice,say]=useState("");
  const [erase,confirm]=useState(false);
  const [reset,refresh]=useState(0);
  useEffect(()=>{
    let current=true;
    function load(){
      seat("profile").then(d=>{if(current)set(d)}).catch(()=>{if(current)say("Couldn’t load fan standings.")});
    }
    load();window.addEventListener("parquet-vote",load);
    return ()=>{current=false;window.removeEventListener("parquet-vote",load)};
  },[]);
  async function update(data:Record<string,string|boolean>){
    try{
      const d=await seat("profile",data);
      if(d.local)throw Error();
      if(data.erase) {confirm(false);set(await seat("profile"));refresh(n=>n+1);say("Your fan votes and city have been deleted.");}
      else{set(d);say(data.city?"You’re counted in "+data.city+".":"You’re off the map.");}
    }catch{say("Couldn’t save that change. Try again.")}
  }
  return <>
    <p className="lead">Call the next game, grade the last one and see how your read compares.</p>
    <Debate key={reset} initial={edition.debate}/>
    <div className="fanColumns">
      <div>
        <small>Your seat</small>
        <h2>{profile?.local?"Offline":profile?.alias||"Fan profile"}</h2>
        <p>{profile?.local?"Open the online site to compare votes. Offline ballots stay on your device.":"Your browser remembers your anonymous seat. A correct winner earns one point. Predictions close at tip."}</p>
        <Link className="more" href="/celtics/games">Go to Game Center <ArrowRight size={16}/></Link>
        {profile?.history?.map(v=>{
          const game=games.find(g=>v.topic.endsWith("-"+g.id));
          const win=v.topic.startsWith("winner-");
          const label=game?(new Date(game.date).toLocaleDateString("en-US",{month:"short",day:"numeric",timeZone:"America/New_York"})+" · "+game.opponent):debates.find(d=>d.id===v.topic)?.title;
          const hit=win&&game?.status==="post"?(v.choice==="Celtics")===(game.bos>game.opp)?" · Hit":" · Miss":"";
          return <div key={v.topic} className="fanRow"><span>{label}</span><strong>{v.choice==="Opponent"?game?.opponent:v.choice}{hit}</strong></div>;
        })}
      </div>
      <div><small>Winner predictions</small><h2>Fan standings</h2>
        {!profile?.leaders?.length && <p>The leaderboard opens when the first predicted game goes final.</p>}
        {profile?.leaders?.map((l,i)=><div key={i} className="fanRow"><span>{i+1}. {l.alias}</span><b>{l.hits} / {l.total}</b></div>)}
      </div>
      <div><small>Roll call</small><h2>Where are you watching?</h2>
        <p>Pick a city to join its count. We only show totals. No location tracking.</p>
        <select aria-label="Join a city" disabled={!profile||profile.local} value={profile?.city||""} onChange={e=>update({city:e.target.value})}>
          <option value="">Off the map</option>{cities.map(c=><option key={c}>{c}</option>)}
        </select>
        {profile?.places?.map(c=><div className="fanRow" key={c.city}><span>{c.city}</span><b>{c.n}</b></div>)}
        <Link className="more" href="/celtics/culture">Find fan groups <ArrowRight size={16}/></Link>
      </div>
    </div>
    <div aria-live="polite">{notice}</div>
    {profile&&!profile.local&&<div className="options">
      <button onClick={()=>erase?update({erase:true}):confirm(true)}>{erase?"Confirm deletion":"Delete my votes and city"}</button>
      {erase&&<button onClick={()=>confirm(false)}>Cancel</button>}
    </div>}
  </>;
}

export function FavoriteSpot(){
  const [name,set]=useState("");
  useEffect(()=>{
    function sync(){
      try {
        const p=localStorage.getItem("parquet.favorite");
        set(p&&players.some(x=>x.name===p)?p:"");
      } catch{}
    }
    const frame=requestAnimationFrame(sync);
    window.addEventListener("storage",sync);
    return ()=>{cancelAnimationFrame(frame);window.removeEventListener("storage",sync)};
  },[]);
  const who=players.find(p=>p.name===name);
  return <div className="favorite">
    <label>Follow a Celtic
      <select value={name} onChange={e=>{set(e.target.value);try{localStorage.setItem("parquet.favorite",e.target.value)}catch{}}}>
        <option value="">Pick a player</option>{players.map(p=><option key={p.id}>{p.name}</option>)}
      </select>
    </label>
    {who&&<Link href={"/celtics/ferry?q="+encodeURIComponent(who.name)}>{(who.pts/who.games).toFixed(1)} points · {(who.reb/who.games).toFixed(1)} rebounds · {(who.ast/who.games).toFixed(1)} assists per game as of {dateLabel}. Ask Ferry ↗</Link>}
  </div>;
}
