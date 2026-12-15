"use client";

import { useState } from "react";
import { ArrowUpRight, Bookmark, Dices, LockKeyhole, RotateCcw, Trash2 } from "lucide-react";
import board from "../picks.json";
import { CopyLink, useCollection, useShared } from "./shared";
import { toggle } from "./numbers";

const validPick=(n:unknown):n is number=>typeof n==="number"&&Number.isInteger(n)&&n>=1&&n<=board.length;
const validBoard=(value:unknown):value is number[]=>Array.isArray(value)&&value.length===board.length&&new Set(value).size===board.length&&value.every(validPick);
const original=board.map(p=>p.n);
const player=(id:number)=>board[id-1];
const boston=board.findIndex(p=>p.team==="Celtics");

export function WatchButton({id}:{id:number}) {
  const {items,save,temporary}=useCollection("watch",validPick);
  const selected=items.includes(id);
  return <button type="button" className="fo-control fo-watch" aria-pressed={selected}
    aria-label={(selected?"Stop watching ":"Watch ")+player(id).player}
    onClick={()=>save(toggle(items,id))}>
    <Bookmark size={14} fill={selected?"currentColor":"none"}/>
    {selected?(temporary?"Watching this visit":"Watching"):"Watch prospect"}
  </button>;
}

// Perturb the published order for a fan exercise. Never present it as a forecast.
function simulate(){
  return board.map(p=>({id:p.n,value:p.n*.72+p.rank*.28+(Math.random()-.5)*(p.n<=5?3:10)}))
    .sort((a,b)=>a.value-b.value).map(p=>p.id);
}

type MockEntry={time:number; order:number[];reason:string};
function validEntry(item:unknown):item is MockEntry{
  const entry=item as MockEntry;
  return !!entry&&validBoard(entry.order)&&typeof entry.reason==="string"&&Number.isSafeInteger(entry.time);
}

function DraftGame(){
  const shared=useShared("mock",validBoard);
  const [edited,setEdited]=useState<number[]>();
  const [slot,setSlot]=useState(boston);
  const [reason,setReason]=useState("");
  const {items,save,temporary}=useCollection("drafts",validEntry);
  const order=edited||shared||original;
  const candidate=player(order[slot]);
  const current=board[slot];
  const summary=order.map((id,i)=>(i+1)+". "+board[i].team+" · "+player(id).player).join("\n");
  function move(value:number){
    const remaining=order.filter(id=>id!==value);
    remaining.splice(slot,0,value);
    setEdited(remaining);
  }
  function reset(values:number[]){
    setSlot(boston);setEdited(values);setReason("");
  }
  function lock(){
    save([{time:Date.now(),order,reason:reason.trim()},...items]);
    setReason("");
  }

  return <>
    <div className="fo-tools">
      <div className="fo-bar">
        <button className="fo-control" onClick={()=>reset(simulate())}><Dices size={17}/>Simulate a draft</button>
        <button className="fo-control" onClick={()=>setSlot(boston)}>Jump to Boston</button>
        <button className="fo-control" onClick={()=>reset(original)}><RotateCcw size={15}/>Reset to Ferry</button>
      </div>
      <span>Boston picks {player(order[boston]).player} at {boston+1}</span>
    </div>
    <div className="fo-deal">
      <div>
        <div className="fo-form">
          <label>Team on the clock
            <select value={slot} onChange={e=>setSlot(Number(e.target.value))}>
              {board.map((p,i)=><option value={i} key={i}>#{p.n} · {p.team}{p.via?" via "+p.via:""}</option>)}
            </select>
          </label>
          <label>Your selection
            <select value={candidate.n} onChange={e=>move(Number(e.target.value))}>
              {order.slice(slot).map(id=><option value={id} key={id}>{player(id).player} · {player(id).pos}</option>)}
            </select>
          </label>
        </div>
        <p>Earlier selections stay put. Picking someone here slides the players you pass over down one spot.</p>
        <div className="fo-order" role="group" aria-label="Edit a draft pick">
          {order.map((id,i)=><button key={i} aria-pressed={slot===i} onClick={()=>setSlot(i)}>
            <span>{i+1}</span><span>{board[i].team}</span><strong>{player(id).player}</strong>
            <span>{player(id).pos}</span>
            <span aria-label={"Ferry projected "+id}>{id===i+1?"–":id>i+1?"↑ "+(id-i-1):"↓ "+(i+1-id)}</span>
          </button>)}
        </div>
      </div>
      <div className="fo-result">
        <div aria-live="polite">
          <small>#{slot+1} · {current.team}</small>
          <h2>{candidate.player}</h2>
          <p>{candidate.pos} · {candidate.height} · {candidate.school}</p>
          <p>{candidate.stats} per game</p>
          <p>{candidate.n===current.n?candidate.fit:"Ferry has "+candidate.player+" at No. "+candidate.n+" to the "+candidate.team+". You’ve moved him "+Math.abs(candidate.n-slot-1)+" places "+(candidate.n>slot+1?"up.":"down.")}</p>
          <p>{candidate.question}</p>
        </div>
        <WatchButton id={candidate.n}/>
        <div className="fo-notes">
          <label htmlFor="fo-case">What’s your bet on this class?</label>
          <textarea id="fo-case" value={reason} maxLength={300} rows={2} onChange={e=>setReason(e.target.value)} placeholder="I’d take a guard at 25 because…"/>
          <div className="fo-bar">
            <button className="fo-control fo-save" onClick={lock}><LockKeyhole size={15}/>Lock my mock</button>
            <CopyLink param="mock" label="Share draft" value={order} summary={summary}/>
          </div>
          <p className="fo-fine">{temporary?"Storage unavailable. This visit only.":"Locks a dated copy on this device. Shared boards leave out your notes."}</p>
        </div>
      </div>
    </div>
    {items.length>0&&<div className="fo-journal">
      <small>Your locked boards · {items.length}</small>
      {items.map(record=><div key={record.time}><div><span>{new Date(record.time).toLocaleString("en-US",{dateStyle:"medium",timeStyle:"short"})}</span>
        <h3>Boston · {player(record.order[boston]).player}</h3>
        {record.reason&&<p>{record.reason}</p>}</div>
        <button className="fo-control" onClick={()=>{reset(record.order);setReason(record.reason)}}>Load copy</button>
        <button className="fo-control" aria-label="Delete saved mock" onClick={()=>save(items.filter(entry=>entry.time!==record.time))}><Trash2 size={15}/></button>
      </div>)}
    </div>}
    <p className="fo-fine">Each simulation mixes Ferry’s projected slot with his prospect rank and a random variation. The team order stays fixed. Arrows compare your board with the December 11 projection.</p>
  </>;
}

const gators="https://floridagators.com/news/2026/10/7/mens-basketball-2026-27-tv-schedule-announced";
const vandy="https://vucommodores.com/sports/mbball/schedule/season/2026-27";
const games=[
  {date:"Dec 18 · 5 pm ET",teams:"Southern Indiana at Vanderbilt",tv:"SEC Network+",ids:[26],watch:"Watch how Tanner gets back to his right hand when a bigger defender goes under a screen.",source:vandy},
  {date:"Dec 18 · 6 pm ET",teams:"Florida vs. Grand Canyon",tv:"ESPNU",ids:[25],watch:"When a second defender commits to the ball, can Condon turn a short roll into a corner three for a teammate?",source:gators},
  {date:"Jan 9 · 11 am ET",teams:"Vanderbilt at Florida",tv:"ESPN",ids:[25,26],watch:"Two Boston options, one possession. If Condon switches onto Tanner, who forces the next rotation?",source:gators},
  {date:"Feb 27 · 3 pm ET",teams:"Florida at Arkansas",tv:"ABC",ids:[22,25],watch:"See whether Richmond takes the first open three. Watch who boxes Condon out when the shot goes up.",source:gators},
];

function ScoutList(){
  const {items,save,temporary}=useCollection("watch",validPick);
  const [filter,setFilter]=useState(false);
  const [focus,setFocus]=useState(25);
  const watchGames=games.filter(g=>!filter||g.ids.some(id=>items.includes(id)));
  return <div className="fo-split">
    <section>
      <small>2026–27 · Selected broadcasts</small>
      <h2>Who should I watch?</h2>
      <label className="fo-filter"><input type="checkbox" checked={filter} onChange={e=>setFilter(e.target.checked)}/>Only my prospects</label>
      {!watchGames.length&&<p>No featured broadcasts on your list. Clear the filter to see the full slate.</p>}
      {watchGames.map(g=><article key={g.teams} className="fo-game">
        <span>{g.date} · {g.tv}</span>
        <h3>{g.teams}</h3>
        <p>{g.watch}</p>
        <div className="fo-bar">{g.ids.map(id=><button key={id} className="fo-control" aria-pressed={focus===id} onClick={()=>setFocus(id)}>{player(id).player}</button>)}
          <a href={g.source} target="_blank" rel="noreferrer">Schedule <ArrowUpRight size={13}/></a>
        </div>
      </article>)}
    </section>
    <section>
      <small>Saved on this device · {items.length}</small>
      <h2>Scouting list</h2>
      <select aria-label="Select a prospect to watch" value={focus} onChange={e=>setFocus(Number(e.target.value))}>
        {board.map(p=><option value={p.n} key={p.n}>#{p.n} · {p.player}</option>)}
      </select>
      <p>{player(focus).school} · {player(focus).pos} · {player(focus).height}</p>
      <p>{player(focus).stats} per game</p>
      <p>{player(focus).question}</p>
      <WatchButton id={focus}/>
      {temporary&&<p className="fo-fine">Storage unavailable. This visit only.</p>}
      {items.map(id=><div key={id} className="fo-shortlist">
        <button onClick={()=>setFocus(id)}>#{id} · {player(id).player}</button><button onClick={()=>save(toggle(items,id))} aria-label={"Remove "+player(id).player}><Trash2 size={15}/></button>
      </div>)}
      <p className="fo-fine">Broadcast times can change. Confirm tipoff and player availability with the schools.</p>
    </section>
  </div>;
}

export function DraftExtras(){
  const [view,setView]=useState(0);
  return <section id="mock-builder" className="fo fo-draft">
    <small>2027 · Fan GM</small>
    <div className="fo-tabs">
      {["Build a mock","Scouting list & TV"].map((name,i)=><button key={name} aria-pressed={i===view} onClick={()=>setView(i)}>{name}</button>)}
    </div>
    <div hidden={view!==0}><DraftGame/></div>
    <div hidden={view!==1}><ScoutList/></div>
  </section>;
}
