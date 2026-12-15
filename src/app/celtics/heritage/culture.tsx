"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Check, ChevronRight, Clock3, MapPin } from "lucide-react";

const vignettes=[
  {
    kicker:"Sneakers", headline:"The cleverest part of Tatum’s first shoe is at the heel",
    art:"tatum", credit:"Jordan Brand design notes",url:"https://about.nike.com/en/newsroom/releases/jordan-brand-tatum-1-official-images/",
    text:["Watch a little kid try to put on a basketball shoe. The heel folds over, a sock bunches up and somebody ends up on the floor tugging a loop. That problem made it all the way to the design team for Jayson Tatum’s first signature sneaker.",
      "Tatum helped shape a version specifically for kids. The back gives way to let a foot slide in, then returns to hold it. It’s a small detail you’d miss in a photo of the adult pair. It’s also the part a parent might appreciate most on the way out the door."],
  },
  {
    kicker:"Alumni", headline:"Leon Powe, back at practice for a different reason",
    art:"garden", credit:"Celtics · Pursuing Pathways",url:"https://www.nba.com/celtics/community/pursuing-pathways",
    text:["Ask a Boston fan about Leon Powe and you might get a story about the 2008 Finals. Ask a student who went to the Auerbach Center in the spring of 2022 and you might hear about college.",
      "When the Celtics launched Pursuing Pathways, Powe joined members of the front office to tell students about their experiences in higher education. Imagine getting to ask someone who played for a championship team what surprised him most on campus. That’s a different kind of access to an NBA locker room."],
  },
  {
    kicker:"Community", headline:"Two rookies and a first day in Boston",
    art:"draft",credit:"Celtics · June 30, 2026",url:"https://www.nba.com/celtics/news/sidebar-summer-20260630-cenac-mitchell-make-their-first-assists-as-celtics-in-the-boston-community",
    text:["The draft gave Chris Cenac Jr. and Dillon Mitchell a pair of numbers, 27 and 40. Their first full day in Boston gave them faces to put with the city’s name.",
      "The rookies spent time with local kids and visited Boston neighborhoods. There’s a reason to bookmark the photos from that first trip. Years from now, someone who met them that day will remember a version of both players that came before a single NBA minute in green."],
  },
  {
    kicker:"Hometown", headline:"Tatum’s work back in St. Louis",
    art:"tatum",credit:"SoFi · The Jayson Tatum Foundation",url:"https://www.sofi.com/newsroom/sofi-and-the-jayson-tatum-foundation-host-the-first-of-many-financial-literacy-workshops-for-first-time-homebuyers-in-st-louis/",
    text:["One useful question to ask about a player’s foundation is what happens after the cameras leave. In St. Louis, one answer was a workshop for people preparing to buy their first home.",
      "SoFi reported a $1 million commitment to support first-time buyers, matched by Tatum. The partnership with his foundation put financial education alongside the grants. The place is part of the story, too. He built that project in the city where he grew up."],
  },
];

const arena = "https://www.tdgarden.com";
const guide=arena+"/plan-your-visit/";
const visits=[
  {name:"First game",heading:"Find the floor before you buy",
    entries:[
      ["Compare your section","Use the Garden’s seat finder to check the angle. For watching plays develop, I’d compare a center-court balcony seat with a lower corner at the same price.","Seat finder",guide+"seating"],
      ["Check the essentials","Open the ticket on your phone before reaching the doors. Leave bags at home when possible and check the current rules for your event.","Entry policies",arena+"/policies"],
      ["Plan for the people coming with you","The Garden publishes elevator access, companion seating and sensory resources. Pick a meeting spot together before entering the crowd.","Accessibility",arena+"/accessibility"],
    ]},
  {name:"Getting there",heading:"Build the trip around North Station",
    entries:[
      ["Take the T","The Green and Orange lines both stop at North Station. Check the destination on your train and the last service home before tipoff.","Transit directions",guide+"transportation"],
      ["Book parking ahead","The North Station Garage sits beneath the arena. Check the event window and parking rate for your date, especially if you plan to eat first.","Garage information",guide+"directions-parking/north-station-garage/"],
      ["Know your entrance","Follow the gate listed for your ticket. Look up the arena’s current entry instructions before you head to Causeway Street.","Know before you go",arena+"/know-before-you-go/"],
    ]},
  {name:"Food & drinks",heading:"Where to meet before tipoff",
    entries:[
      ["Hub Hall","The food hall at The Hub on Causeway lets everyone order separately. A useful first stop when the group includes picky eaters.","Browse vendors","https://www.hubhallboston.com/"],
      ["Hurricane’s at the Garden","A nearby sports bar for a sit-down meal or an away game with other fans. Check game coverage, event bookings and age requirements directly.","Hours and menus","https://www.hurricanesboston.com/"],
      ["Inside the arena","Check concessions and guest services for your seating level. For food allergies, contact the venue ahead of time to ask about available options.","Arena guide",guide+"a-z-guide"],
    ]},
  {name:"Make a day of it",heading:"Get closer to the history",
    entries:[
      ["The Sports Museum","Book a guided tour on a day it runs. The exhibits are inside TD Garden, and tour availability depends on the arena schedule.","Tour calendar","https://www.sportsmuseum.org/visit/"],
      ["Find your family’s banner","Ask everyone to choose a championship season before you get there. Look for the year in the rafters and see how Boston won it.","Open the banner room","/celtics/history"],
      ["Catch a second game","See when Boston plays at home again. Leave extra time for the journey if a weekend game has an early tip.","Celtics schedule","/celtics/schedule"],
    ]},
];

const communities=[
  {place:"Boston",lat:42.36,lon:-71.06,zone:"America/New_York",city:"Boston",label:"Hurricane’s at the Garden",
    body:"Looking for a screen near North Station? Check with the bar about the matchup and seating before you head in.",action:"Venue details",url:"https://www.hurricanesboston.com/"},
  {place:"Brazil",lat:-23.55,lon:-46.63,zone:"America/Sao_Paulo",city:"São Paulo",label:"Celtics Brasil",
    body:"Read the history of a Portuguese-language community that grew around following Boston from Brazil.",action:"Read in Portuguese",url:"https://celticsbrasil.com.br/nossa-historia/"},
  {place:"Italy",lat:41.9,lon:12.5,zone:"Europe/Rome",city:"Rome",label:"Celtics.it",
    body:"Find Italian-language game discussion, fan reactions and threads about the roster. Browse the forum before the next late tip.",action:"Visit the forum",url:"https://www.celtics.it/forum/"},
  {place:"Philippines",lat:14.6,lon:120.98,zone:"Asia/Manila",city:"Manila",label:"Philippine Celtics fans",
    body:"A fan shared a look inside a Celtics–Lakers watch party in the Philippines. The timezone puts a Boston night game right around breakfast.",action:"See the fan post",url:"https://www.reddit.com/r/bostonceltics/comments/1j71sze/philippine_celtics_fans_at_a_celticslakers_watch/"},
];

function Out({url,label}:{url:string;label:string}) {
  return url.startsWith("/")?<Link href={url} className="hxSource">{label}<ChevronRight size={14}/></Link>:
    <a href={url} className="hxSource" target="_blank" rel="noreferrer">{label}<ArrowUpRight size={14}/></a>;
}

function OffCourt(){
  const [pick,setPick]=useState(0);
  const story=vignettes[pick];
  return <section className="hxCulture">
    <article aria-live="polite">
      <div className="hxPhoto">
        <Image unoptimized fill priority src={"/celtics/"+story.art+".webp"} alt=""/>
        <div><small>Off the court · {story.kicker}</small><h2>{story.headline}</h2></div>
      </div>
      <div className="hxCopy">
        {story.text.map(p=><p key={p}>{p}</p>)}
        <Out url={story.url} label={story.credit}/>
      </div>
    </article>
    <aside className="hxCases">
      <small>Life outside the lines</small>
      {vignettes.map((s,i)=><button key={s.kicker} aria-pressed={i===pick} onClick={()=>setPick(i)}>
        <b>0{i+1}</b><span><small>{s.kicker}</small>{s.headline}</span><ChevronRight size={16}/>
      </button>)}
    </aside>
  </section>;
}

function Garden(){
  const [choice,setChoice]=useState(0);
  const [done,setDone]=useState<string[]>([]);
  const visit=visits[choice];
  const list=["Check the seats","Load mobile tickets","Pick a meeting spot","Plan the trip home"];
  return <section className="hxSplit">
    <div>
      <small>TD Garden · Boston, MA</small>
      <h2>{visit.heading}</h2>
      <div className="hxSwitcher">
        {visits.map((v,i)=><button aria-pressed={i===choice} key={v.name} onClick={()=>setChoice(i)}>{v.name}</button>)}
      </div>
      <div className="hxGuide" aria-live="polite">{visit.entries.map(([name,body,action,url])=>
        <article key={name}><h3>{name}</h3><p>{body}</p><Out url={url} label={action}/></article>)}</div>
    </div>
    <aside className="hxSide">
      <Image unoptimized className="hxWide" width={835} height={469} src="/celtics/garden.webp" alt="Illustration of the rafters over the Celtics court"/>
      <Out label="Directions to TD Garden" url="https://www.google.com/maps/dir/?api=1&destination=TD+Garden+Boston+MA"/>
      <h2>Game night checklist</h2>
      <p className="hxNote" aria-live="polite">{done.length} of {list.length} ready for this visit</p>
      {list.map(task=><button className="hxTick" aria-pressed={done.includes(task)} key={task}
        onClick={()=>setDone(d=>d.includes(task)?d.filter(t=>t!==task):[...d,task])}>
        <span>{done.includes(task)&&<Check size={15}/>}</span>{task}
      </button>)}
    </aside>
  </section>;
}

function FanMap(){
  const [region,setRegion]=useState(0);
  const [month,setMonth]=useState(0);
  const [hour,setHour]=useState(19);
  const pin=communities[region];
  const instant=new Date(Date.UTC(2026,month,14,hour+(month===0?5:4)));
  const local=(timeZone:string)=>new Intl.DateTimeFormat("en-US",{weekday:"short",hour:"numeric",minute:"2-digit",timeZone}).format(instant);
  return <section className="hxSplit">
    <div>
      <small>Fan map · Four places to start</small>
      <h2>Same tip, different clocks</h2>
      <p>Explore fan stories and local communities. Pins represent regions. Check directly for upcoming gatherings.</p>
      <div className="hxWorld">
        <Image unoptimized fill src="/celtics/heritage/world.svg" alt=""/>
        {communities.map((c,i)=><button key={c.place} aria-label={"Find fans in "+c.place} aria-pressed={i===region}
          style={{left:(c.lon+180)/3.6+"%",top:(90-c.lat)/1.8+"%"}} onClick={()=>setRegion(i)}><MapPin size={24} strokeWidth={2.4}/></button>)}
      </div>
      <div className="hxSwitcher">{communities.map((c,i)=><button key={c.place} aria-pressed={i===region} onClick={()=>setRegion(i)}>{c.place}</button>)}</div>
      <Out label="Map data · Natural Earth" url="https://www.naturalearthdata.com/downloads/110m-physical-vectors/"/>
    </div>
    <div className="hxSide">
      <div aria-live="polite"><small>{pin.place}</small><h2>{pin.label}</h2><p>{pin.body}</p>
        <Out url={pin.url} label={pin.action}/></div>
      <div className="hxClock">
        <small>Try a tipoff · Sample dates</small>
        <div className="hxSwitcher">
          <select aria-label="Sample date" value={month} onChange={e=>setMonth(Number(e.target.value))}>
            <option value={0}>Jan 14, 2026</option><option value={5}>Jun 14, 2026</option>
          </select>
          <select aria-label="Tipoff in Boston" value={hour} onChange={e=>setHour(Number(e.target.value))}>
            {[13,17,19,20,21].map(t=><option key={t} value={t}>{t-12} PM ET</option>)}
          </select>
        </div>
        <p aria-live="polite"><Clock3 size={18}/> {pin.city} · {local(pin.zone)}</p>
      </div>
      <Out label="Visit the fan zone" url="/celtics/fans"/>
    </div>
  </section>;
}

export function Culture() {
  const [tab,setTab]=useState(0);
  return <div className="hx">
    <div className="hxTabs">{["Off the court","Garden guide","Fan map"].map((name,i)=><button key={name} aria-pressed={tab===i} onClick={()=>setTab(i)}>{name}</button>)}</div>
    <div hidden={tab!==0}><OffCourt/></div>
    <div hidden={tab!==1}><Garden/></div>
    <div hidden={tab!==2}><FanMap/></div>
  </div>;
}
