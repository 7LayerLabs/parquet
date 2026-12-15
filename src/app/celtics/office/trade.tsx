"use client";

import { useState } from "react";
import Image from "next/image";
import { ArrowLeftRight, Bookmark, Check, RotateCcw, Trash2 } from "lucide-react";
import { APRON, TAX, assess, boston, davis, exact, isProposal, money, partners, payroll, picks, sabonis, toggle, type Partner, type Proposal } from "./numbers";
import { CopyLink, useCollection, useShared } from "./shared";

type Entry = { saved:number; note:string; deal:Proposal };

function validEntry(value:unknown):value is Entry {
  if(!value||typeof value!=="object")return false;
  const {saved,note,deal}=value as Entry;
  return Number.isSafeInteger(saved)&&typeof note==="string"&&isProposal(deal);
}

function title(deal:Proposal) {
  const {sent,acquired}=assess(deal);
  const assets=deal.picks.map(i=>picks[i]);
  return [...sent.map(p=>p.name), ...assets].join(" + ")+" for "+acquired.map(p=>p.name).join(" + ");
}

function Side({city,club,code,amount,list,selected,choose}:{
  city:string;club:string;code:string;amount:number;
  list:Array<{ name:string;position:string;pay:number[] }>;
  selected:number[];choose:(i:number)=>void;
}) {
  return <section className="fo-side">
    <div className="fo-team">
      <Image src={"/celtics/teams/"+code+".webp"} width={40} height={40} alt="" unoptimized/>
      <div><small>{city} sends</small><h3>{club}</h3></div>
      <b>{money(amount)}</b>
    </div>
    <div className="fo-list" role="group" aria-label={city+" players"}>
      {list.map((p,i)=>{
        const active=selected.includes(i);
        const blocked=p.name==="Payton Pritchard";
        return <button key={p.name} type="button" disabled={blocked} aria-pressed={active} onClick={()=>choose(i)}>
          <i>{active&&<Check size={13} strokeWidth={3}/>}</i>
          <span>{p.name}{blocked&&<em>Extension · unavailable</em>}
            {p.name==="Neemias Queta"&&<em>Eligible Jan 6</em>}
          </span>
          <span>{p.position}</span><b title={exact(p.pay[0])}>{money(p.pay[0])}</b>
        </button>;
      })}
    </div>
  </section>;
}

function Ruling({deal}:{deal:Proposal}) {
  const {next,complete,issues,sent,acquired,count,other,roster,limit,theirLimit,outgoing}=assess(deal);
  const gap=next-payroll;
  const delayed=sent.some(p=>p.name==="Neemias Queta");
  return <aside className="fo-result" aria-live="polite" aria-atomic="true">
    <small>Boston after the deal</small>
    <h2>{!complete?"Choose both sides":issues.length?"Needs a change":delayed?"Wait until Jan 6":"Salary test passed"}</h2>
    {!complete?<p>Choose at least one player from each team to compare salaries.</p>:<>
      <div className="fo-number"><b>{money(next)}</b> {gap===0?"Unchanged":money(gap)+(gap>0?" added":" saved")}</div>
      <dl>
        {([["Tax line",TAX],["Hard cap",APRON]] as const).map(([name,max])=>
          <div key={name}><dt>{name}</dt><dd className={next>max?"fo-warn":"fo-ok"}>{next===max?"At line":money(next-max)+(next>max?" over":" under")}</dd></div>)}
        <div><dt>Standard contracts</dt><dd>{count}</dd></div>
      </dl>
      {issues.map(t=><p key={t} className="fo-warn">{t}</p>)}
      {!issues.length&&<p>The salaries fit this two-team estimate. Both front offices still have to agree on the price.</p>}
      {delayed&&<p className="fo-warn">Queta’s extension keeps him off the table until January 6.</p>}
      {count<14&&<p>Budget for {14-count} more {count===13?"signing":"signings"} to get back to 14 players.</p>}
      {sent.some(p=>p.name==="Derrick White")&&<p>White has a trade bonus. This estimate uses his base cap charge.</p>}
      <details>
        <summary>See the salary math</summary>
        <p>Boston can receive up to {exact(Math.max(0,Math.min(limit,APRON-payroll+outgoing)))} after applying the hard cap. {deal.partner} can receive up to {exact(theirLimit)} on ordinary matching, with projected salary of {money(other)}.</p>
        <p>Crossing the tax line costs ownership money. Crossing the hard cap stops Boston from making the deal.</p>
      </details>
      <details>
        <summary>Who’s in the rotation?</summary>
        {["G","F","C"].map((pos,i)=><p key={pos}><b>{["Guards","Forwards","Centers"][i]}</b><br/>{roster.filter(p=>p.position===pos).map(p=>p.name).join(", ")||"No listed players"}</p>)}
        <p>{deal.picks.length?"Boston also sends "+deal.picks.map(i=>picks[i]).join(", ")+".":"Boston keeps every pick."}</p>
      </details>
      <div className="fo-fit"><small>What changes on the floor</small>
        {acquired.map(p=><p key={p.name}>{p.fit}</p>)}
      </div>
    </>}
  </aside>;
}

export function TradeDesk(){
  const shared=useShared("deal",isProposal);
  const [edited,setEdited]=useState<Proposal>();
  const [note,setNote]=useState("");
  const deal=edited||shared||davis;
  const partner=partners[deal.partner];
  const {outgoing,incoming,complete,issues}=assess(deal);
  const {items:book,save,temporary}=useCollection("trade",validEntry);
  const choose=(next:Proposal)=>{setEdited(next);setNote("")};
  function setTeam(team:Partner){
    if(team!==deal.partner)setEdited({...deal,partner:team,incoming:[0]});
  }
  return <>
    <div className="fo-tools">
      <div className="fo-bar"><span>Start with a scenario</span>
        <button className="fo-control" onClick={()=>choose(davis)}>Davis for George</button>
        <button className="fo-control" onClick={()=>choose(sabonis)}>Sabonis for two</button>
        <button className="fo-control" onClick={()=>choose({partner:deal.partner,out:[],incoming:[],picks:[]})}><RotateCcw size={14}/>Clear</button>
      </div>
      <label>Trade with <select value={deal.partner} onChange={e=>setTeam(e.target.value as Partner)}>
        {Object.keys(partners).map(name=><option key={name}>{name}</option>)}
      </select></label>
    </div>
    <div className="fo-deal">
      <div>
        <div className="fo-pair">
          <Side city="Boston" club="Celtics" code="bos" amount={outgoing} list={boston} selected={deal.out} choose={i=>setEdited({...deal,out:toggle(deal.out,i)})}/>
          <div className="fo-swap"><ArrowLeftRight size={17}/></div>
          <Side city={deal.partner} club={partner.team} code={partner.logo} amount={incoming} list={partner.players} selected={deal.incoming} choose={i=>setEdited({...deal,incoming:toggle(deal.incoming,i)})}/>
        </div>
        <details className="fo-assets">
          <summary>Include Boston picks ({deal.picks.length})</summary>
          <p>Picks change the price. They add no salary to this year’s trade.</p>
          {picks.map((p,i)=><label key={p}><input type="checkbox" checked={deal.picks.includes(i)} onChange={()=>setEdited({...deal,picks:toggle(deal.picks,i)})}/>{p}</label>)}
        </details>
        <div className="fo-notes">
          <label htmlFor="fo-reason">Your case for the deal</label>
          <textarea id="fo-reason" value={note} onChange={e=>setNote(e.target.value)} rows={2} maxLength={300} placeholder="Who closes games? Which pick would you protect?"/>
          <div className="fo-bar">
            <button className="fo-control fo-save" disabled={!complete} onClick={()=>{
              save([{saved:Date.now(),note:note.trim(),deal}, ...book]);setNote("");
            }}><Bookmark size={15}/>Save proposal</button>
            {complete && <CopyLink label="Share trade" param="deal" value={deal} summary={"Parquet · "+title(deal)+" · "+(issues.length?"Needs a change":"See salary assumptions")}/>}
            <span>{temporary?"Storage unavailable. Saved for this visit only.":"Notes stay on this device."}</span>
          </div>
        </div>
      </div>
      <Ruling deal={deal}/>
    </div>
    {book.length>0&&<section className="fo-journal">
      <small>Your GM notebook · {book.length}</small>
      {book.map(entry=><div key={entry.saved}>
        <div><span>{new Date(entry.saved).toLocaleString("en-US",{dateStyle:"medium",timeStyle:"short"})}</span>
          <h3>{title(entry.deal)}</h3>{entry.note&&<p>{entry.note}</p>}</div>
        <button className="fo-control" onClick={()=>{setEdited(entry.deal);setNote(entry.note);document.querySelector(".fo-tools")?.scrollIntoView({block:"start"})}}>Reopen</button>
        <button className="fo-control" aria-label={"Delete saved "+title(entry.deal)} onClick={()=>save(book.filter(x=>x.saved!==entry.saved))}><Trash2 size={15}/></button>
      </div>)}
    </section>}
    <details>
      <summary>Where the numbers come from</summary>
      <p>December 15, 2026 snapshot. These are fan proposals using selected players. Washington and Sacramento salaries come from ShamSports. Partner totals use listed commitments, which can differ from apron payroll.</p>
      <p>We test both sides as a single simultaneous deal. Below the first apron, use the larger of 125% of salary sent plus $250,000 or twice salary sent plus $250,000 capped at outgoing plus $9.096M. Above the apron, incoming cannot exceed outgoing. Boston’s separate hard cap is {exact(APRON)}.</p>
      <p>Trade exceptions, bonuses, options, waivers, other team restrictions, pick conveyance and roster deadlines can change the answer. Treat the result as a first check. A player appearing here tells you nothing about his availability.</p>
      <div className="credits">
        <a href="https://www.celticscrew.com/contracts" target="_blank" rel="noreferrer">Boston contracts ↗</a>
        <a href={partner.source} target="_blank" rel="noreferrer">{deal.partner} salaries ↗</a>
        <a href="https://73-9.org/nba-trade-machine/how-it-works" target="_blank" rel="noreferrer">Matching formula ↗</a>
        <a href="https://www.yardbarker.com/nba/articles/special_trade_eligibility_dates_for_202627/s1_14822_44591496" target="_blank" rel="noreferrer">Eligibility dates ↗</a>
        <a href="https://www.sportsbugle.com/nba/salary-cap/celtics" target="_blank" rel="noreferrer">Trade restrictions ↗</a>
      </div>
    </details>
  </>;
}
