"use client";

import { useState } from "react";
import { ArrowUpRight } from "lucide-react";

// Boston's 14 standard contracts, Nov 18. These are illustrative salary swaps only.
const salary = 198_722_406;
const tax = 200_428_000;
const ceiling = 209_015_000;
const cases = [
  {
    title:"Current roster", incoming:0, outgoing:0,
    verdict:"A little room before the tax",
    note:"Boston used the full mid-level exception on Mitchell Robinson. That made the first apron a hard ceiling for the season. The tax line comes sooner, and crossing it costs money.",
  },
  {
    title:"Davis for George", incoming:58_456_566, outgoing:54_126_380,
    verdict:"Under the hard cap, over the tax",
    note:"George for Davis would add about $4.33M. Getting back under the tax would take another move. The proposed picks came from Chris Mannix. Nobody has reported that Boston put them on the table.",
    source:"https://www.basketball-reference.com/contracts/WAS.html", team:"Washington",
  },
  {
    title:"Sabonis for two", incoming:45_472_000, outgoing:30_348_000+15_044_000,
    verdict:"Only $80,000 apart on salary",
    note:"White and Robinson for Sabonis would leave Boston with 13 standard deals. The next signing would eat into that tax cushion. Robinson became trade eligible on December 15. This is Ferry’s exercise, with no reported offer.",
    source:"https://www.basketball-reference.com/contracts/SAC.html", team:"Sacramento",
  },
];
const money=(n:number)=>"$"+(Math.round(Math.abs(n)/10_000)/100).toFixed(2)+"M";

export function Payroll() {
  const [active,setActive]=useState(0);
  const deal=cases[active];
  const total=salary+deal.incoming-deal.outgoing;
  return <section className="insight payroll">
    <div className="row">
      <h2>Can it happen?</h2>
      <div className="options">
        {cases.map((item,i)=><button key={item.title} aria-pressed={i===active} onClick={()=>setActive(i)}>{item.title}</button>)}
      </div>
    </div>
    <div className="explain" aria-live="polite">
      <div>
        <h3>{deal.verdict}</h3>
        <p>{deal.note}</p>
        <p className="meta">Ferry · Dec 15, 2026 · Boston payroll only. Other teams’ limits, salary matching rules and roster moves still need checking.</p>
      </div>
      <dl>
        {active!==0 && <><div><dt>Boston sends</dt><dd>{money(deal.outgoing)}</dd></div>
          <div><dt>Boston receives</dt><dd>{money(deal.incoming)}</dd></div></>}
        <div><dt>{active===0?"Team salary":"Projected salary"}</dt><dd>{money(total)}</dd></div>
        <div><dt>Tax at {money(tax)}</dt><dd className={total>tax?"above":"below"}>{money(tax-total)} {total>tax?"over":"under"}</dd></div>
        <div><dt>Hard cap at {money(ceiling)}</dt><dd className="below">{money(ceiling-total)} under</dd></div>
      </dl>
    </div>
    <div className="credits">
      <a href="https://www.celticscrew.com/news/celtics-payroll-cap-space-2026-27" target="_blank" rel="noreferrer">Celtics Crew · Nov 18 payroll <ArrowUpRight size={14}/></a>
      {deal.source && <a href={deal.source} target="_blank" rel="noreferrer">{deal.team} salaries <ArrowUpRight size={14}/></a>}
      {active===1 && <a href="https://www.hoopsrumors.com/2026/12/celtics-interested-in-anthony-davis.html" target="_blank" rel="noreferrer">Davis reporting <ArrowUpRight size={14}/></a>}
      {active===2 && <a href="https://www.hoopsrumors.com/2026/12/88-nba-players-newly-eligible-to-be-traded.html" target="_blank" rel="noreferrer">Trade eligibility <ArrowUpRight size={14}/></a>}
    </div>
  </section>;
}
