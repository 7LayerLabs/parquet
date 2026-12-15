"use client";

import { useState, type ReactNode } from "react";
import Image from "next/image";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import { branches, championships, championsUrl, focus, forks, record, rivals, seasons, seasonName, seasonUrl, seriesName, seriesUrl, tradeRoot, type Season } from "./archive";

function Source({href,children}:{href:string;children:ReactNode}) {
  return <a className="hxSource" href={href} target="_blank" rel="noreferrer">{children}<ArrowUpRight size={14}/></a>;
}

function Playoffs({year,rounds}: Season) {
  return <div className="hxRounds">
    {rounds.length ? rounds.map(r=><div key={r.stage}>
      <span>{r.stage}</span>
      <strong>{seriesName(r.team,year)}</strong>
      <b className={r.w<r.l?"hxLoss":""}>{r.w}–{r.l}</b>
    </div>):<p>Boston missed the playoffs that season.</p>}
  </div>;
}

function Banners({openYear}:{openYear:(year:number)=>void}) {
  const [index,setIndex]=useState(championships.length-1);
  const season=championships[index];
  const story=focus[season.year];
  const playoffs=record(season.rounds);
  return <section className="hxBanners">
    <div className="hxArena">
      <Image src="/celtics/garden.webp" alt="" fill priority unoptimized/>
      <div className="hxArenaHead"><h2>In the rafters</h2><span>18 championships</span></div>
      <div className="hxFlags" role="group" aria-label="Championship years">
        {championships.map((s,i)=><button key={s.year} aria-pressed={index===i} onClick={()=>setIndex(i)} aria-label={"Banner "+(i+1)+", "+s.year}>
          <span>Boston</span>
          <svg aria-hidden="true" viewBox="0 0 40 40"><circle cx="20" cy="20" r="17"/><path d="M3 20h34M20 3v34M8 8q17 12 0 24M32 8Q15 20 32 32"/></svg>
          <b>{s.year}</b>
        </button>)}
      </div>
      <div className="hxBannerFoot">
        <span>Choose a banner to revisit the run.</span>
        <button className="circle" aria-label="Previous banner" onClick={()=>setIndex((index+17)%18)}><ChevronLeft size={18}/></button>
        <button className="circle" aria-label="Next banner" onClick={()=>setIndex((index+1)%18)}><ChevronRight size={18}/></button>
      </div>
    </div>
    <div className="hxStory" aria-live="polite">
      <small>Banner {index+1} · {seasonName(season.year)}</small>
      <h3>{story.title}</h3>
      <p>{story.text}</p>
      <div className="hxMini"><strong>{season.w}–{season.l}</strong> season <strong>{playoffs.w}–{playoffs.l}</strong> playoffs <span>{story.coach}</span></div>
      <Playoffs {...season}/>
      <div className="hxSources">
        <button onClick={()=>openYear(season.year)}>Explore season <ChevronRight size={15}/></button>
        <Source href={story.link||championsUrl}>NBA archive</Source>
      </div>
    </div>
  </section>;
}

function SeasonBook({year,select}:{year:number;select:(year:number)=>void}) {
  const selected=seasons[year-1947];
  const prev=seasons[year-1948];
  const change=prev?selected.w-prev.w:0;
  const rate=(s:Season)=>Math.round(s.w/(s.w+s.l)*1000)/10;
  return <section className="hxSplit">
    <div>
      <small>1946–47 to 2025–26</small>
      <h2>Every season, one square at a time</h2>
      <p>Choose the year the season ended. A gold year means a title. The bar shows the share of games Boston won.</p>
      <div className="hxYears">{seasons.map(s=>
        <button key={s.year} className={focus[s.year]?"hxGold":""} aria-pressed={year===s.year} aria-label={seasonName(s.year)+", "+s.w+" wins"+(focus[s.year]?", champions":"")}
          onClick={()=>{
            select(s.year);
            if(window.matchMedia("(max-width:880px)").matches) document.getElementById("hxSeason")?.scrollIntoView({block:"start"});
          }}><i style={{height:rate(s)+"%"}}/>{s.year}</button>
      )}</div>
    </div>
    <div className="hxSide" id="hxSeason" aria-live="polite">
      <div className="hxYearHead">
        <button className="circle" aria-label="Previous season" disabled={year===1947} onClick={()=>select(year-1)}><ChevronLeft size={16}/></button>
        <h2>{seasonName(year)}</h2>
        <button className="circle" aria-label="Next season" disabled={year===2026} onClick={()=>select(year+1)}><ChevronRight size={16}/></button>
      </div>
      <div className="hxMini"><strong>{selected.w}–{selected.l}</strong> season <span>{rate(selected)}% wins</span></div>
      <p>{prev ? (change ? Math.abs(change)+(change>0?" more":" fewer")+" wins than the season before." : "The same win total as the year before.") : "The Celtics’ first season in the Basketball Association of America."} {focus[year] && "NBA champions."}</p>
      <Playoffs {...selected}/>
      <div className="hxSources"><Source href={"https://www.basketball-reference.com/teams/BOS/"+year+".html"}>Roster & stats</Source>
        <Source href={seasonUrl}>Records</Source><Source href={seriesUrl}>Playoff results</Source></div>
    </div>
  </section>;
}

function Rivalries({openYear}:{openYear:(year:number)=>void}) {
  const [index,setIndex]=useState(0);
  const rival=rivals[index];
  const history=seasons.flatMap(s=>s.rounds.filter(r=>r.team===rival.team || (rival.team==="76ers" && r.team==="Nationals")).map(r=>({...r,year:s.year}))).reverse();
  const won=history.filter(r=>r.w>r.l).length;
  const games=record(history);
  return <section>
    <div className="hxTeams">{rivals.map((r,i)=>
      <button key={r.team} aria-pressed={index===i} onClick={()=>setIndex(i)}>
        <Image unoptimized width={34} height={34} src={"/celtics/teams/"+r.code+".webp"} alt=""/>{r.team}
      </button>)}</div>
    <div className="hxSplit" aria-live="polite">
      <div className="hxSide">
        <small>Playoffs · Through 2026</small>
        <h2>{rival.title}</h2>
        <p>{rival.body}</p>
        <div className="hxMini"><strong>{won}–{history.length-won}</strong> series <strong>{games.w}–{games.l}</strong> games</div>
        <p className="hxNote">Boston’s record against the franchise across all playoff rounds. Pick a series to see how that season ended.</p>
        <div className="hxSources"><Source href={seriesUrl}>All series</Source></div>
      </div>
      <div className="hxMeetings">
        {history.map(r=><button key={r.year} onClick={()=>openYear(r.year)}>
          <b>{r.year}</b><span>{r.stage}{r.team==="Nationals"?" · Syracuse":""}</span>
          <strong className={r.w<r.l?"hxLoss":""}>{r.w>r.l?"W":"L"} {r.w}–{r.l}</strong><ChevronRight size={14}/>
        </button>)}
      </div>
    </div>
  </section>;
}

function FamilyTree(){
  const [index,setIndex]=useState(2);
  return <section className="hxTree">
    <small>Brooklyn · July 2013</small>
    <h2>What did Boston get for Pierce and Garnett?</h2>
    <p>Three first-round picks and a swap came back in the deal that sent the two stars to Brooklyn. Pick a branch to trace where it led.</p>
    <div className="hxSources"><Source href={tradeRoot}>Original trade · Boston.com</Source></div>
    <div className="hxBranches">{branches.map((b,i)=><button key={b.asset} aria-pressed={i===index} onClick={()=>setIndex(i)}>
      <span>{b.asset}</span>{b.name}
    </button>)}</div>
    <ol className="hxFlow" aria-live="polite">{branches[index].steps.map(([year,title,body,url])=>
      <li key={title}><small>{year}</small><h3>{title}</h3><p>{body}</p><Source href={url}>Read the report</Source></li>)}</ol>
  </section>;
}

function WhatIf(){
  const [event,setEvent]=useState(0);
  const [answer,setAnswer]=useState(0);
  const fork=forks[event];
  return <section className="hxSplit">
    <div>
      <small>Alternate histories · Fan debate</small>
      <h2>Make one different call</h2>
      <div className="hxCases">{forks.map((f,i)=><button key={f.year} aria-pressed={event===i} onClick={()=>{setEvent(i);setAnswer(0)}}><b>{f.year}</b>{f.title}<ChevronRight size={16}/></button>)}</div>
    </div>
    <div className="hxSide" aria-live="polite">
      <small>What happened</small><p>{fork.fact}</p><Source href={fork.url}>The record</Source>
      <div className="hxSwitcher">{fork.paths.map(([label],i)=><button key={label} aria-pressed={answer===i} onClick={()=>setAnswer(i)}>{label}</button>)}</div>
      <small>Hypothetical</small>
      <p>{fork.paths[answer][1]}</p>
    </div>
  </section>;
}

const pages=["Banner room","Season archive","Rivalry vault","Trade tree","What if?"];
export function History() {
  const [tab,setTab]=useState(0);
  const [year,setYear]=useState(2024);
  function jumpTo(index:number){
    setTab(index);
    document.getElementById("hxHistory")?.scrollIntoView({block:"start"});
  }
  function openYear(value:number){
    setYear(value);
    jumpTo(1);
  }
  return <div id="hxHistory" className="hx">
    <div className="hxTabs">{pages.map((p,i)=><button key={p} aria-pressed={i===tab} onClick={()=>setTab(i)}>{p}</button>)}</div>
    {tab===0 && <Banners openYear={openYear}/>}
    {tab===1 && <SeasonBook year={year} select={setYear}/>}
    {tab===2 && <Rivalries openYear={openYear}/>}
    {tab===3 && <FamilyTree/>}
    {tab===4 && <WhatIf/>}
    {tab===0 && <section className="hxQuick">
      <button onClick={()=>openYear(1973)}><small>1972–73</small><h3>The 68-win team without a banner</h3><span>See where the run ended <ChevronRight size={15}/></span></button>
      <button onClick={()=>jumpTo(3)}><small>2013 to 2024</small><h3>How one pick helped land Tatum and White</h3><span>Follow the trade <ChevronRight size={15}/></span></button>
      <button onClick={()=>jumpTo(2)}><small>Boston vs. Los Angeles</small><h3>Before the purple and gold</h3><span>Explore the rivalry <ChevronRight size={15}/></span></button>
    </section>}
  </div>;
}
