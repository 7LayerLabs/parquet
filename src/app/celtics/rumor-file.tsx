"use client";

import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { stories } from "./stories";
const brown=stories.find(s=>s.slug==="brown-rumor")!;
const cases=[
  {
    name:"Anthony Davis",status:"Reported interest",date:"Dec 15, 2026",
    title:"How far has Boston gone?",
    known:"One original report names Boston. No sourced offer or direct negotiation has surfaced in this file.",
    events:[
      ["Before Dec 14","Chris Mannix proposes a package built around George and draft capital. It starts as an analyst’s idea.","https://www.si.com/nba/celtics/onsi/celtics-trade-for-anthony-davis-one-nba-insider-would-be-a-little-surprised-01m9h4eweqgt"],
      ["Dec 14","Josh Robbins and David Aldridge identify Boston as an interested team. Follow-up coverage that cites the pair counts as the same report.","https://www.hoopsrumors.com/2026/12/celtics-interested-in-anthony-davis.html"],
      ["Dec 15","Marc Stein flags Philadelphia as another team to watch. That widens the market without confirming a Celtics offer.","https://basketball.realgm.com/wiretap/288840/Sixers-Emerge-As-Team-To-Watch-For-Anthony-Davis-Trade"],
    ],
    upside:"Boston could switch a big onto a guard without surrendering the rim on the next pass.",
    risk:"George just closed a Cup final. If he leaves, who creates a shot when Tatum sits?",
    watch:"Watch for independent reporting on a specific conversation or an asking price. I’d keep Philadelphia’s 2031 first out of it.",
    link:"/celtics/story/anthony-davis",action:"Read the full argument",
  },
  {
    name:"Domantas Sabonis",status:"Fan proposal",date:"Dec 15, 2026",
    title:"A fit on paper. A hard sell on the floor.",
    known:"The Celtics version is a salary exercise. Ferry has no confirmed Boston contact with Sacramento.",
    events:[
      ["Dec 4","Ferry compares outgoing salaries to the Kings’ commitment to Sabonis. White and Robinson together come within $80,000.","https://www.basketball-reference.com/contracts/SAC.html"],
      ["Dec 15","Robinson becomes eligible to move. That removes a timing obstacle without resolving roster size, team interest or deal terms.","https://www.hoopsrumors.com/2026/12/88-nba-players-newly-eligible-to-be-traded.html"],
    ],
    upside:"Play through Sabonis at the elbow and let Tatum cut behind an overplay.",
    risk:"You lose White’s ball pressure and Robinson’s rebounding. Queta also needs somewhere to stand.",
    watch:"I’d want a plan for replacing White before taking this any further. Watch for actual Celtics reporting first.",
    link:"/celtics/war-room",action:"Try it in the War Room",
  },
  {
    name:"Brown to Milwaukee",status:"Closed · Rumor archive",date:"Jul 7, 2026",
    title:"The deal that went somewhere else",
    known:"The June proposal became a different July transaction. Boston sent Brown to Philadelphia.",
    events:[
      ["June","A reported proposal for Giannis puts Brown in the conversation. There is no completed deal with Milwaukee.",brown.sources[0][1]],
      ["July 6","Boston announces George and draft picks in the deal with Philadelphia.","https://www.nba.com/celtics/news/press-release-20260706-celtics-acquire-nine-time-nba-all-star-paul-george-and-future-draft-picks"],
    ],
    upside:"The appeal was pairing two players who demand help on every drive.",
    risk:"The proposal depended on Milwaukee choosing Boston’s offer. Miami got Giannis instead.",
    watch:"The return Boston actually got is the story now. Follow the picks to see what the deal eventually becomes.",
    link:"/celtics/story/brown-rumor",action:"Revisit the reporting",
  }
];
export function RumorFile(){
  const [index,choose]=useState(0);
  const item=cases[index];
  return <section className="caseFile">
    <div className="options">{cases.map((c,i)=><button key={c.name} aria-pressed={index===i} onClick={()=>choose(i)}>{c.name}</button>)}</div>
    <div className="caseGrid">
      <article><small>{item.status} · {item.date}</small><h2>{item.title}</h2><p>{item.known}</p>
        <p><b>Why it’s tempting</b> {item.upside}</p><p><b>The catch</b> {item.risk}</p>
        <p><b>Ferry’s view</b> {item.watch}</p>
        <Link className="more" href={item.link}>{item.action}<ArrowUpRight size={16}/></Link>
      </article>
      <div><small>Follow the sources</small>{item.events.map(([date,event,href])=>
        <a key={date} href={href} target="_blank" rel="noreferrer"><b>{date} <ArrowUpRight size={14}/></b>{event}</a>)}</div>
    </div>
  </section>;
}
