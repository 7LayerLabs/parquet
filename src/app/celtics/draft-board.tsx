"use client";

import { Fragment, useState } from "react";
import { ChevronDown, Search } from "lucide-react";
import mock from "./picks.json";
import { WatchButton } from "./office/mocks";

const options = [
  {
    name: "Alex Condon", bio: "Florida · Forward / center", pick: 25,
    line: "12.5 points, 8.4 rebounds and 4.5 assists per game",
    fit: "Put him at the foul line when two defenders chase Tatum. He can hit a cutter, find a corner shooter or turn and go. A big who can make that read would let Boston keep running offense while the starters rest.",
    risk: "He hit 37.5% from three in this sample, but fewer than one shot in five came from deep. His 59.2% at the line is a warning. If the opposing center can camp under the basket, the passing lanes disappear.",
    call: "Ferry’s pick. He gives Boston another frontcourt passer on a rookie deal. Check his eligibility decision and whether he’ll shoot the open three without a pause.",
  },
  {
    name: "Tyler Tanner", bio: "Vanderbilt · Point guard", pick: 26,
    line: "17.7 points, 3.6 assists and 3.0 steals per game",
    fit: "Tanner ranked one place ahead of Condon on the combined board. The appeal is a second ball handler who can get into the paint when the first action stalls. A 76.5% free throw mark gives the jumper a little more credibility.",
    risk: "At six feet and 167 pounds, he’d draw screens from every big wing in a playoff series. Can he fight over the pick fast enough to keep Boston from switching? There are already several guards competing for those minutes.",
    call: "The alternative at 25. If Condon stays in school or his foul shooting stays below 60%, Ferry would take Tanner. In this version he goes to Philadelphia one pick later.",
  },
  {
    name: "Billy Richmond III", bio: "Arkansas · Wing", pick: 22,
    line: "Boston’s Dec 4 projection at No. 21",
    fit: "An experienced college wing makes sense on a roster trying to win now. Brad Stevens already went to Arkansas for Jordan Walsh. Familiarity can help the evaluation, though it tells us very little about who he’ll actually take.",
    risk: "The early 43.5% three-point clip came on low volume. Count the open attempts he passes up. The Celtics need a wing who makes opponents pay for doubling Tatum.",
    call: "Memphis takes him at 22 in the Dec 11 update. Boston’s projected slot slipped four places, so the original choice came off the board before the Celtics could make it.",
  },
];

export function ProspectDesk({compact = false}: {compact?: boolean}) {
  const [index, setIndex] = useState(0);
  const prospect = options[index];
  return <section className={"prospects paperPanel" + (compact ? " compact" : "")}>
    <small>Ferry’s draft notebook · Dec 11</small>
    <h2>Who’s worth the 25th pick?</h2>
    <div className="options">{options.map((p,i) => <button key={p.name} aria-pressed={index===i}
      onClick={()=>setIndex(i)}>{["Condon","Tanner","Richmond"][i]}</button>)}</div>
    <div className="scout" aria-live="polite">
      <div>
        <small>Projected #{prospect.pick} · {prospect.bio}</small>
        <h3>{prospect.name}</h3>
        <p>{prospect.line}</p>
        <p className="decision">{prospect.call}</p>
      </div>
      <div><strong>How he’d play in Boston</strong><p>{prospect.fit}</p>
        {!compact && <><strong>What could go wrong</strong><p>{prospect.risk}</p></>}
      </div>
    </div>
    {!compact && <details className="compare">
      <summary>Compare Condon and Tanner side by side</summary>
      <table>
        <thead><tr><th>Dec 11 snapshot</th><th>Condon</th><th>Tanner</th></tr></thead>
        <tbody>
          {[
            ["Combined rank","#26","#25"],["Projected pick","#25 · BOS","#26 · PHI"],
            ["Points","12.5","17.7"],["Rebounds","8.4","5.3"],["Assists","4.5","3.6"],
            ["Free throws","59.2%","76.5%"],["Share of shots from three","19%","31%"],
            ["Best use","Passing big","Lead guard"],["Question","Will he shoot?","Can he switch?"],
          ].map(([key,a,b])=><tr key={key}><th>{key}</th><td>{a}</td><td>{b}</td></tr>)}
        </tbody>
      </table>
      <p>College stats are per game. Ferry ranked Tanner slightly higher overall. Condon still got the nod because Boston has more guards than bigs under contract beyond this season.</p>
    </details>}
  </section>;
}

export function MockBoard() {
  const [round,setRound] = useState("Round 1");
  const [query,setQuery] = useState("");
  const [open,setOpen] = useState<number>();
  const fold = (s:string) => s.normalize("NFD").replace(/\p{Mark}/gu,"").toLowerCase();
  const term = fold(query.trim());
  const rows = mock.filter(({n,team,via,player,pos,school,previous}) => {
    if (term) return fold([n,team,via,player,pos,school].join(" ")).includes(term);
    if (round === "Boston") return team === "Celtics" || via === "Celtics";
    if (round === "Movers") return Math.abs(n-previous)>=3;
    return round === "Round 1" ? n <= 30 : n > 30;
  });
  return <section className="mock">
    <small>2027 projections · Dec 11, 2026</small>
    <h2>The Friday 60</h2>
    <p>Boston slid from 21 to 25. Phoenix gets Boston’s second in this projection. Open a pick for the scouting notes, or choose Movers for players who shifted at least three spots since December 4.</p>
    <div className="row">
      <div className="options">{["Round 1","Round 2","Boston","Movers"].map(tab=><button key={tab}
        aria-pressed={round===tab && !term} onClick={()=>{setRound(tab);setQuery("");setOpen(undefined)}}>{tab}</button>)}</div>
      <label><Search size={17}/><input aria-label="Search all 60 picks" type="search" placeholder="Search all 60 picks" value={query} onChange={e=>{setQuery(e.target.value);setOpen(undefined)}}/></label>
    </div>
    <div className="picks" key={round+term}>
      <div className="pick labels"><span>Pick</span><span>Team</span><span>Prospect</span><span>Pos.</span><span>School or club</span><span>Change</span></div>
      {rows.map(({n,team,via,player,pos,school,stats,height,alternative,rank,previous,fit,question})=>
        <Fragment key={n}>
          <button className={"pick"+(team==="Celtics"||via==="Celtics"?" boston":"")} aria-expanded={open===n}
            onClick={()=>setOpen(open===n?undefined:n)}>
            <b>{n}</b><span>{team}{via && <em>via {via}</em>}</span><strong>{player}</strong><span>{pos}</span><span>{school}</span>
            <span className="move">{previous>n?"↑ "+(previous-n):previous<n?"↓ "+(n-previous):"–"}</span><ChevronDown size={16}/>
          </button>
          {open===n && <div className="pickNotes">
            <div><small>{height} · Per game</small><p>{stats}</p>
              <p>Ranked #{rank} overall. Projected #{previous} on Dec 4.</p></div>
            <div><small>Why here?</small><p>{fit}</p>
              {alternative && <p>Ferry’s next option is {alternative}.</p>}</div>
            <div><small>What to watch</small><p>{question}</p><WatchButton id={n}/></div>
          </div>}
        </Fragment>)}
      {!rows.length && <p role="status">No match in either round. Try a school, team or surname.</p>}
    </div>
    <details>
      <summary>How Ferry built the board</summary>
      <p>The December 11 projection combines rankings from Jeremy Woo, Tankathon and Gar with roster needs. It considers who runs each draft, the coach’s style, expiring deals, age, and past trades or choices to leave a prospect overseas.</p>
      <p>Take Boston. In Ferry’s review, five of nine selections from 2022 through 2026 were at least 21½ years old. The front office has also traded down repeatedly. If two similarly ranked players fill different needs, the price of moving back belongs in the discussion.</p>
      <p>Rank and slot can move independently. Ivan Kharchenkov went from eighth to seventh with the same three rankings. Trey McKenney fell seven spots on this board. A different November mock had him going to Boston at 28. Neither forecast is a report of team interest.</p>
    </details>
  </section>;
}
