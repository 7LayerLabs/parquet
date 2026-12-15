"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { PickSwap } from "../insights";
import { TradeDesk } from "./trade";
import { APRON, CAP, TAX, SEASONS, assetYears, boston, exact, money, payroll, toggle, total } from "./numbers";
export { DraftExtras } from "./mocks";

const calendar = [
  ["Dec 15, 2026","Two more trade pieces","Mitchell Robinson and Mike Conley become eligible. Watch whether teams call about a center before Boston even considers moving a wing."],
  ["Jan 5, 2027","Ten-day contracts open","A short trial can cover an injury or give a player from Maine a real NBA audition. The daily cap charge still counts."],
  ["Jan 6","Queta’s trade restriction ends","His cap charge is only $2.67M this season. The team acquiring him also takes on his four-year extension."],
  ["Jan 10","Guarantee date","Look for players on other teams to shake loose before non-guaranteed contracts become guaranteed."],
  ["Feb 11 · 3 pm ET","Trade deadline","A deal that adds salary could fit under the hard cap and still leave ownership a tax bill. With Boston this close, ask what the second move would be."],
  ["Summer 2027","The George decision","George chooses whether to collect $56.59M for one more year. Boston can also explore a rookie extension with Scheierman."],
  ["Nov 1, 2027","González option","Decide whether to commit $5.53M for 2028–29. Watch his shooting and how often he takes the tougher perimeter assignment."],
];

function Contracts() {
  const [year,setYear]=useState(1);
  const [omitted,setOmitted]=useState<number[]>([]);
  const entries=boston.filter(p=>p.pay[year]);
  const included=entries.filter(p=>!omitted.includes(boston.indexOf(p)));
  const committed=total(included.map(p=>p.pay[year]));
  const options=entries.filter(p=>p.terms[year]);
  return <div className="fo-contracts">
    <div className="options" aria-label="Contract year">
      {SEASONS.map((s,i)=><button key={s} aria-pressed={i===year} onClick={()=>{setYear(i);setOmitted([])}}>{s}</button>)}
    </div>
    <div className="fo-deal">
      <div>
        <div className="fo-total">
          <span><b>{money(committed)}</b> on the books</span>
          <span>{included.length} standard {included.length===1?"deal":"deals"} · {SEASONS[year]}</span>
        </div>
        {options.length>0&&<p>Use the switches to explore option decisions for this season. A player option belongs to the player.</p>}
        {entries.map(p=>{
          const index=boston.indexOf(p);
          const enabled=!omitted.includes(index);
          const term=p.terms[year];
          return <div className={"fo-player"+(enabled?"":" fo-off")} key={p.id}>
            <Image src={"/celtics/players/"+p.id+".webp"} width={56} height={41} unoptimized alt=""/>
            <div>
              <strong>{p.name}</strong>
              <span>{p.position} · {term?term==="non-guaranteed"?"Non-guaranteed":term+" option":"Signed"}{p.name==="Payton Pritchard"&&year>=2?" · estimate":""}</span>
            </div>
            {term ? <button className="fo-switch" role="switch" aria-checked={enabled} aria-label={"Include "+p.name} onClick={()=>setOmitted(toggle(omitted,index))}><i/></button>:<span/>}
            <b title={exact(p.pay[year])}>{money(p.pay[year])}</b>
            <i className="fo-playerBar" style={{width:(100*p.pay[year]/Math.max(...entries.map(c=>c.pay[year])))+"%"}}/>
          </div>;
        })}
      </div>
      <aside className="fo-result">
        <small>Front office view</small>
        <h2>{SEASONS[year]}</h2>
        <p>{[
          "Spending the full mid-level exception on Robinson capped Boston at the first apron. There’s much less room before the tax.",
          omitted.includes(1)?"George walks in this scenario. You’ve taken his contract off the books, but replacing that scoring is another question. Free-agent holds can still occupy cap space.":"George alone costs more than White and Robinson together. Switch him off and see how much flexibility depends on his decision.",
          "White and Robinson both control their options. If both leave, think about who initiates the offense and who protects the rim.",
          "Tatum has the biggest decision on this sheet. If his option comes off the ledger, Boston has to plan for the possibility of a different franchise centerpiece.",
          "Queta is the only current standard contract that runs this far. Future picks, extensions and new deals will fill in the rest.",
        ][year]}</p>
        {options.length>0&&<p className="fo-fit">{exact(total(options.map(p=>p.pay[year])))} depends on options or guarantees. You have removed {exact(total(entries.map(p=>p.pay[year]))-committed)}.</p>}
        <small>Still here by position</small>
        {["G","F","C"].map((pos,i)=><p key={pos}><b>{["Guards","Forwards","Centers"][i]}</b><br/>{included.filter(p=>p.position===pos).map(p=>p.name).join(", ")||"No commitments"}</p>)}
      </aside>
    </div>
    <details>
      <summary>Reading the contract sheet</summary>
      <p>These are individual season views. All options and non-guaranteed amounts start included, assuming earlier years were exercised. Changing a switch only affects the year on screen. The figures exclude two-way deals, future signings, incoming rookies and cap holds.</p>
      <p>Conley’s minimum counts for {exact(2449421)} against the cap. The final two years of Pritchard’s extension are estimates.</p>
      <a className="more" href="https://www.celticscrew.com/contracts" target="_blank" rel="noreferrer">Celtics Crew contract sheet ↗</a>
    </details>
  </div>;
}

function PickVault(){
  const [index,setIndex]=useState(1);
  const [year,label,first,second]=assetYears[index];
  return <>
    <div className="fo-years">
      {assetYears.map(([y,l],i)=><button key={y} aria-pressed={index===i} onClick={()=>setIndex(i)}><b>{y}</b>{l}</button>)}
    </div>
    <div className="fo-split" aria-live="polite">
      <div><small>{year} · First round</small><h2>{label}</h2><p>{first}</p></div>
      <div><small>{year} · Second round</small><h2>Where the picks go</h2><p>{second}</p></div>
    </div>
    {index===1&&<PickSwap/>}
    <div className="credits">
      <Link href="/celtics/draft">Explore the 2027 draft →</Link>
      <a href="https://hoopsnightly.com/teams/celtics/draft-picks" target="_blank" rel="noreferrer">Seven-year pick ledger ↗</a>
      <a href="https://www.nba.com/celtics/news/press-release-20260706-celtics-acquire-nine-time-nba-all-star-paul-george-and-future-draft-picks" target="_blank" rel="noreferrer">Boston’s trade announcement ↗</a>
    </div>
  </>;
}

function Market(){
  const [cost,setCost]=useState(1_000_000);
  return <div className="fo-deal">
    <section>
      <small>2026–27 · Decision calendar</small>
      <div className="fo-timeline">{calendar.map(([date,title,note])=><div key={date}>
        <span>{date}</span><div><h3>{title}</h3><p>{note}</p></div>
      </div>)}</div>
      <div className="credits">
        <a href="https://www.nba.com/news/fantasy-basketball-every-important-date-on-the-2026-27-nba-calendar" target="_blank" rel="noreferrer">NBA calendar ↗</a>
        <a href="https://www.celticscrew.com/contracts" target="_blank" rel="noreferrer">Options ↗</a>
        <a href="https://www.yardbarker.com/nba/articles/special_trade_eligibility_dates_for_202627/s1_14822_44591496" target="_blank" rel="noreferrer">Eligibility ↗</a>
      </div>
    </section>
    <aside className="fo-result">
      <small>Free agency · Seat 15</small><h2>What could Boston add?</h2>
      <p>At {money(payroll-CAP)} above the cap, Boston needs a permitted exception to add a free agent. The most realistic path is a minimum signing. A later start leaves fewer days to pay for.</p>
      <label className="fo-cost">Hypothetical extra cap charge <b>{money(cost)}</b>
        <input type="range" min="0" max="11000000" step="50000" value={cost} aria-valuetext={exact(cost)} onChange={e=>setCost(Number(e.target.value))}/>
      </label>
      <p className={cost>TAX-payroll?"fo-warn":"fo-ok"} aria-live="polite">{cost>APRON-payroll?"Over Boston’s hard cap by "+exact(payroll+cost-APRON)+".":cost>TAX-payroll?"Under the hard cap, but over the tax by "+exact(payroll+cost-TAX)+".":exact(TAX-payroll-cost)+" still left before the tax."}</p>
      <p>This is a budget check. A salary that fits here still needs an exception and an open roster spot.</p>
      <div className="fo-fit"><small>Summer watch</small><p>Conley and Garza have expiring deals. If the price rises, would you rather replace a veteran ball handler or a center who can space the floor?</p></div>
    </aside>
  </div>;
}

export function WarRoom(){
  const [page,setPage]=useState(0);
  return <div className="fo">
    <div className="fo-head">
      <div><small>Boston · Dec 15, 2026</small><h2>Make the call.</h2><p>Start with a rumor. Work out the cost. Decide what you’d give up.</p></div>
      <div className="fo-totals">
        {([["Payroll",payroll],["Below tax",TAX-payroll],["Below hard cap",APRON-payroll]] as const).map(([name,value])=>
          <div key={name}><span>{name}</span><strong title={exact(value)}>{money(value)}</strong></div>)}
      </div>
    </div>
    <div className="fo-tabs">
      {["Trade desk","Future roster","Pick vault","Free agency & dates"].map((label,i)=>
        <button key={label} onClick={()=>setPage(i)} aria-pressed={page===i}>{label}</button>)}
    </div>
    <div hidden={page!==0}><TradeDesk/></div>
    <div hidden={page!==1}><Contracts/></div>
    <div hidden={page!==2}><PickVault/></div>
    <div hidden={page!==3}><Market/></div>
  </div>;
}
