"use client";

import { useState } from "react";
import { ArrowRight, Search } from "lucide-react";
import Link from "next/link";
import board from "./daily.json";
import { dateLabel, stamp } from "./day";
import players from "./players.json";
import prospects from "./picks.json";
import schedule from "./schedule.json";
import { stories, storyUrl } from "./stories";
import { championships, seasons, seasonName, seriesName } from "./heritage/archive";
import { assetYears, boston, payroll, TAX, APRON, money } from "./office/numbers";

const prompts=["What did Baylor do off the bench?","Tatum vs White","Who’s hurt?","Who owns our 2028 pick?","Is the Davis rumor real?","How did 1986 end?","Who do we play next?","How close are we to the tax?"];
const answer=(title:string,body:string,link:string,action:string)=>({title,body,href:"/celtics/"+link,action});
const normalize=(text:string)=>text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9 ]/g," ").trim();
function explain(input:string){
  const q=normalize(input),words=new Set(q.split(/\s+/)), year=Number(q.match(/\b(?:19|20)\d\d\b/)?.[0]);
  const is=(s:string)=>normalize(s).split(" ").some(x=>x.length>=4&&words.has(x));
  const people=players.filter(p=>is(p.name)||words.has("55")&&p.num==="55");
  const season=seasons.find(s=>s.year===year);
  const asset=assetYears.find(a=>Number(a[0])===year);
  const prospect=prospects.find(p=>q.includes(normalize(p.player)))||prospects.find(p=>is(p.player)&&!people.length);
  if(/injur|hurt|status|availab|probable|doubtful|questionable|sitting|will .* play/.test(q)){
    const list=board.availability.filter(p=>!people.length||people.some(x=>x.name===p.name));
    return answer("Availability at "+stamp(board.checked),(list.length?list.map(p=>p.name+" is listed as "+p.status+".").join(" "):"There’s no matching entry in the injury feed. Absence from this list doesn’t guarantee a player will dress.")+" Check again before tip.","morning","Check the latest report");
  }
  if(asset)return answer(asset[0]+" · "+asset[1],asset[2]+" "+asset[3],"war-room","Open the pick vault");
  if(season){
    return answer(seasonName(year)+" · "+season.w+" wins, "+season.l+" losses",season.rounds.length?season.rounds.map(r=>r.stage+" against the "+seriesName(r.team,year)+" — Boston "+(r.w>r.l?"won ":"lost ")+r.w+"–"+r.l+".").join(" "):"Boston missed the playoffs.","history","Explore the season archive");
  }
  if(/championship|banner|titles/.test(q))return answer(championships.length+" championships",championships.map(s=>s.year).join(", ")+". Pick a banner for the series that put it there.","history","Visit the banner room");
  if(/sabonis|davis|rumor|trade|jaylen/.test(q)){
    const story=stories.find(s=>s.slug===(/jaylen|brown/.test(q)?"brown-rumor":"anthony-davis"))!;
    if(q.includes("sabonis"))return answer("A fan proposal","White and Robinson get the dollars close. That leaves Boston looking for someone to guard the point of attack. There’s no verified Boston offer in this file.","rumors","Read the rumor file");
    return answer(story.title,story.intro,"story/"+story.slug,"Read the reporting");
  }
  if(/tax|contract|salary|cap\b|apron|payroll/.test(q)){
    const deal=boston.find(p=>people[0]?.id===p.id);
    return answer(deal?deal.name+" · "+money(deal.pay[0]):"Boston’s salary commitments","The 2026–27 board totals "+money(payroll)+". That puts Boston "+money(TAX-payroll)+(payroll<TAX?" below":" above")+" the tax and "+money(APRON-payroll)+(payroll<APRON?" below":" above")+" the first apron. Boston would still need a valid exception to sign a free agent over the cap.","war-room","Model a move");
  }
  if(prospect||/draft|pick|prospect/.test(q)){
    const pick=prospect||prospects.find(p=>p.team==="Celtics")!;
    return answer("Ferry’s mock · No. "+pick.n+" · "+pick.player,pick.school+" · "+pick.pos+". "+pick.fit+" "+pick.question,"draft","See the draft board");
  }
  if(/next game|play next|tonight|schedule|last game|last night/.test(q)&&!people.length){
    const g=/last/.test(q)?schedule.games.filter(g=>g.status==="post").at(-1):schedule.games.find(g=>g.status!=="post");
    if(g)return answer((g.home?"Hosting ":"At the ")+g.opponent,new Date(g.date).toLocaleDateString("en-US",{timeZone:"America/New_York",month:"long",day:"numeric"})+" · "+stamp(g.date)+" · "+g.venue+". "+(g.status==="post"?"Boston "+g.bos+", "+g.opponent+" "+g.opp+".":g.broadcast?"National broadcast on "+g.broadcast+".":"Check local listings."),"games?game="+g.id,"Open this game");
  }
  if(people.length===1&&people[0].num==="55"&&/bench|week|historic|record|first|four|washington|wizard/.test(q)){
    return answer("Four Fives for No. 55","Against Washington, Scheierman grabbed six offensive and eight defensive rebounds, made five threes and had five assists. Boston says an NBA reserve had never reached five in all four in a game. Watch how he got two of those boards just 4.3 seconds apart.","story/four-fives-for-55","Replay his night");
  }
  if(people.length){
    const duo=people.slice(0,2);
    const lines=duo.map(p=>{
      if(!p.games)return p.name+" hasn’t played a regular-season game yet.";
      const rate=(n:number)=>(n/p.games).toFixed(1);
      return p.name+" averages "+rate(p.pts)+" points, "+rate(p.reb)+" boards and "+rate(p.ast)+" assists in "+rate(p.minutes)+" minutes across "+p.games+" regular-season games.";
    });
    const [a,b]=duo;
    if(b&&a.minutes&&b.minutes){
      const [lead,other]=a.ast/a.minutes>b.ast/b.minutes?[a,b]:[b,a];
      lines.push("Give them the same 36 minutes and the assist comparison is "+(36*lead.ast/lead.minutes).toFixed(1)+" for "+lead.name+" and "+(36*other.ast/other.minutes).toFixed(1)+" for "+other.name+". That adjusts for playing time. Their roles and teammates still matter.");
    }
    return answer(duo.map(p=>p.name).join(" vs. "),lines.join("\n\n"),"roster","See roles and game logs");
  }
  if(/standing|record|east|seed|rank/.test(q)){
    const c=board.east.find(t=>t.code==="BOS")!;
    return answer("Boston · "+c.record,"The Celtics sit at No. "+c.rank+" in the East. "+board.east.slice(0,3).map(t=>t.team+" ("+t.record+")").join(", ")+" lead the conference. The NBA Cup final is excluded.","morning","See all 15 teams");
  }
  const article=stories.find(s=>normalize(s.title).split(" ").some(w=>w.length>4&&words.has(w)));
  if(article)return {...answer(article.title,article.intro,"news","Read the feature"),href:storyUrl(article)};
  return answer("I don’t have that in the archive","Try two players, a season ending year, a draft prospect or a question about the standings. For developing news, start with the five sourced notes in the morning edition.","morning","Read the morning edition");
}

export function AskFerry({initial=""}:{initial?:string}){
  const [input,change]=useState(initial),[query,set]=useState(initial||prompts[0]);
  function ask(q:string){
    if(!q.trim())return;
    change(q);set(q.trim());
    const url=new URL(location.href);
    if(url.protocol==="file:")url.hash="/celtics/ferry?q="+encodeURIComponent(q);
    else url.searchParams.set("q",q);
    window.history.replaceState(window.history.state,"",url);
  }
  const reply=explain(query);
  return <section className="ferryDesk">
    <p className="lead">Search Parquet’s reporting, player stats and season archive through {dateLabel}. Answers come from this edition and work offline.</p>
    <form onSubmit={e=>{e.preventDefault();ask(input)}}>
      <Search size={21}/><input aria-label="Ask Ferry a question" value={input} onChange={e=>change(e.target.value)} placeholder="Compare two players or ask about a pick" maxLength={140}/>
      <button className="primary" disabled={!input.trim()}>Ask <ArrowRight size={16}/></button>
    </form>
    <div className="answers">
      <article aria-live="polite"><small>{query}</small><h2>{reply.title}</h2><p>{reply.body}</p>
        <Link className="more" href={reply.href}>{reply.action} <ArrowRight size={16}/></Link></article>
      <aside><small>Try asking</small>{prompts.map(p=><button key={p} onClick={()=>ask(p)}>{p}<ArrowRight size={14}/></button>)}</aside>
    </div>
  </section>
}
