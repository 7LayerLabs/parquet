import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import players from "./players.json";
import picks from "./picks.json";

export function AtAGlance() {
  return <section className="block glance">
    <div>
      <small>Today’s number · Dec 15</small>
      <h2>43 assists</h2>
      <p>Boston made 49 shots against Washington. Only six came without an assist. The Celtics hadn’t passed their way to that many baskets since February 1990.</p>
      <Link className="more" href="/celtics/story/white-wizards">How White started it <ArrowRight size={15}/></Link>
    </div>
    <div>
      <small>Now / Next · Dec 6</small>
      <h2>Who moves up?</h2>
      {[...players].sort((a,b)=>a.now-b.now).slice(0,5).map(p=>
        <div className="row" key={p.id}><span>{p.now}. {p.name}</span><b>{p.next===p.now?"Holds":p.next<p.now?"↑ "+(p.now-p.next):"↓ "+(p.next-p.now)} · #{p.next}</b></div>)}
      <Link className="more" href="/celtics/roster">Compare both rankings <ArrowRight size={15}/></Link>
    </div>
    <div>
      <small>Pick watch · Dec 11</small>
      <h2>Boston at 25</h2>
      {picks.slice(22,27).map(p=><div className={"row"+(p.team==="Celtics"?" ourPick":"")} key={p.n}><span>{p.n}. {p.player}</span><b>{p.team}</b></div>)}
      <Link className="more" href="/celtics/draft">Open the Friday 60 <ArrowRight size={15}/></Link>
    </div>
  </section>;
}

export function Morning() {
  return <section className="morning">
    <div>
      <small>Ferry’s morning report · Dec 15, 2026</small>
      <h2>Boston wakes up in first.</h2>
      <p>Six straight league wins for Boston and four straight losses for Philly. The Cup final makes it seven Celtics wins on the floor, but only six count in the standings.</p>
      <a className="more" href="https://www.nba.com/news/starting-5-december-15-2026" target="_blank" rel="noreferrer">Around the East <ArrowUpRight size={16}/></a>
    </div>
    <div className="morningLinks">
      {[
        ["roster","Roster","George or White? It depends on the timeline."],
        ["draft","2027 mock","Condon, Tanner and all 60 picks"],
        ["rumors","Trade watch","The Davis report and the Sabonis math"],
      ].map(([path,tag,label])=><Link key={path} href={"/celtics/"+path}><div><small>{tag}</small>{label}</div><ArrowRight size={18}/></Link>)}
    </div>
  </section>;
}

const updates = [
  {
    date:"Dec 15", title:"Boston enters the Davis conversation", label:"Reported interest",
    text:"Ferry flagged one original report naming the Celtics. Several stories cite the same two reporters. An offer, a price and direct negotiations are still unconfirmed.",
    link:"/celtics/story/anthony-davis", action:"What Boston could give up",
  },
  {
    date:"Dec 15", title:"The Sixers need help inside", label:"Rival watch",
    text:"Ferry’s early shortlist for a backup big started with Jalen Smith for shooting, Jaxson Hayes for a lower-cost rim runner and Mo Bamba for a familiar option. Those are fit projections. No claim here that Philadelphia called on any of the three.",
    note:"Marc Stein has since named Philadelphia as a team to watch for Davis. For Boston, the question is who plays the minutes Embiid sits. A shooting center could pull Queta away from the rim. A lob threat asks the weak-side defenders to stay closer to the paint.",
    source:"https://basketball.realgm.com/wiretap/288840/Sixers-Emerge-As-Team-To-Watch-For-Anthony-Davis-Trade",
  },
  {
    date:"Dec 13", title:"Would Sabonis make sense in green?", label:"Trade exercise",
    text:"Ferry’s December 4 salary exercise put Paul George at about $54.1 million and Domantas Sabonis at $45.5 million this season. A straight swap would lower Boston’s outgoing roster cost by roughly $8.6 million. Sacramento would have to take on that difference.",
    note:"A passing center could give Tatum more chances to cut. But where does Queta play, and who takes George’s late-clock shots? The real reporting Ferry tracked concerned Sacramento and Brooklyn. The Boston version is a thought experiment, with no offer assumed.",
  },
];
export function RumorBoard() {
  return <section className="rumorDesk">
    <small>Ferry’s notebook · December 2026</small>
    {updates.map(item=><div key={item.title}>
      <h3>{item.date}</h3>
      <div>
        <small>{item.label}</small>
        <h2>{item.title}</h2>
        <p>{item.text}</p>
        {item.note && <p>{item.note}</p>}
        {item.source && <a className="more" href={item.source} target="_blank" rel="noreferrer">Stein via RealGM <ArrowUpRight size={16}/></a>}
        {item.link && <Link className="more" href={item.link}>{item.action} <ArrowRight size={16}/></Link>}
      </div>
    </div>)}
  </section>;
}
