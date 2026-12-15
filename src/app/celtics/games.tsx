"use client";

import { ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight, CalendarDays } from "lucide-react";
import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { Game } from "./schedule";

const east = "America/New_York";
const date = new Intl.DateTimeFormat("en-US", {timeZone: east, weekday: "short", month: "short", day: "numeric"});
const time = new Intl.DateTimeFormat("en-US", {timeZone: east, hour: "numeric", minute: "2-digit"});
const month = new Intl.DateTimeFormat("en-US", {timeZone: east, month: "long", year: "numeric"});
const gameUrl = (game: Game) => "https://www.espn.com/nba/game/_/gameId/" + game.id;
const gameTime = (g: Game) => time.format(new Date(g.date)) + " ET";
const gameDate = (g: Game) => date.format(new Date(g.date));
const logo = (code: string) => "/celtics/teams/" + code.toLowerCase() + ".webp";

export function ScoreStrip({ games, offline }: {games: Game[]; offline: boolean}) {
  const next = games.findIndex(g => g.status !== "post");
  const [index, setIndex] = useState(next < 0 ? games.length - 1 : next);
  const game = games[index];
  const done = game.status === "post";
  const live = game.status === "in";
  const previous = games.slice(Math.max(index-3,0),index);
  return <aside className="scoreStrip" aria-label="Celtics schedule">
    <div className="wrap">
      <div className="recent">
        {previous.map(g => <a href={gameUrl(g)} target="_blank" rel="noreferrer" key={g.id}>
          <Image src={logo(g.code)} unoptimized width={30} height={30} alt={g.opponent}/>
          <div>
            <span>{gameDate(g).split(", ")[1]} · {g.home ? "vs" : "at"} {g.code}</span>
            {g.status === "pre" ? gameTime(g) : <>
              {g.status === "in" ? <b>Live</b> : g.bos > g.opp ? <b>W</b> : <b className="loss">L</b>}
              {g.bos}–{g.opp}
            </>}
          </div>
        </a>)}
      </div>
      <div className="featuredGame">
        <button disabled={!index} aria-label="Previous game" onClick={() => setIndex(index-1)}><ChevronLeft size={17}/></button>
        <a className="match" href={gameUrl(game)} target="_blank" rel="noreferrer" aria-live="polite">
          <small>{live ? "Live" : done ? "Final" : index===next ? "Next game" : "Upcoming"}</small>
          <div className="matchup">
            <Image src={logo(game.code)} unoptimized width={34} height={34} alt="" />
            <div>
              {game.home ? "vs" : "at"} {game.opponent}
              <span>{gameDate(game)} · {done ? game.bos+"–"+game.opp : live ? game.info+" "+game.bos+"–"+game.opp : gameTime(game)}</span>
            </div>
          </div>
          <div className="network">{game.venue}<span>{offline ? "As of Dec 15" : game.broadcast || (game.home ? "Home" : "Away")}</span></div>
        </a>
        <button disabled={index===games.length-1} aria-label="Next game" onClick={() => setIndex(index+1)}><ChevronRight size={17}/></button>
      </div>
      <Link className="more" href="/celtics/schedule">Full schedule <ArrowRight size={15}/></Link>
    </div>
  </aside>;
}

export function GameCard({ games, offline }: { games: Game[]; offline: boolean }) {
  const next = games.findIndex(g => g.status !== "post");
  const [index, setIndex] = useState(next < 0 ? games.length - 1 : next);
  const game = games[index];
  const done = game.status === "post";
  const live = game.status === "in";
  return (
    <aside className="gameCard">
      <div className="row">
        <h2><CalendarDays size={19}/>{live ? "In progress" : done ? "Final" : index === next ? "Next game" : "Upcoming"}</h2>
        <div className="arrows">
          <button disabled={!index} aria-label="Previous game" onClick={() => setIndex(index-1)}><ChevronLeft size={19}/></button>
          <button disabled={index === games.length-1} aria-label="Next game" onClick={() => setIndex(index+1)}><ChevronRight size={19}/></button>
        </div>
      </div>
      <a className="match" href={gameUrl(game)} target="_blank" rel="noreferrer" aria-live="polite">
        <div className="matchup">
          <div><Image src={logo("bos")} unoptimized width={66} height={66} alt="" />Celtics</div>
          <em>{done || live ? game.bos + "–" + game.opp : game.home ? "VS" : "@"}</em>
          <div><Image src={logo(game.code)} unoptimized width={66} height={66} alt="" />{game.opponent}</div>
        </div>
        <strong>{gameDate(game)}{!done && " · " + (live ? game.info : gameTime(game))}</strong>
        <span>{game.venue}{game.broadcast && !done && " · " + game.broadcast}</span>
      </a>
      {offline && <p>Schedule as of Dec 15, 2026</p>}
      <Link className="more" href="/celtics/schedule">Full schedule <ArrowRight size={16} /></Link>
    </aside>
  );
}

export function Schedule({games}: {games: Game[]}) {
  const months = [...new Set(games.map(g => month.format(new Date(g.date))))];
  const initial = games.find(g => g.status !== "post") || games[games.length-1];
  const [selected, setSelected] = useState(month.format(new Date(initial.date)));
  return <>
    <div className="options">
      {months.map(m => <button key={m} aria-pressed={m === selected} onClick={() => setSelected(m)}>{m.slice(0,3)}</button>)}
    </div>
    <h2>{selected}</h2>
    {games.filter(g => month.format(new Date(g.date)) === selected).map(g => (
      <a href={gameUrl(g)} target="_blank" rel="noreferrer" className="fixture" key={g.id}>
        <span>{gameDate(g)}</span>
        <div><Image src={logo(g.code)} unoptimized width={40} height={40} alt=""/>{g.home ? "vs" : "@"} {g.opponent}</div>
        <span>{g.venue}{g.cup ? " · Cup final" : g.broadcast && " · " + g.broadcast}</span>
        <strong>{g.status === "post" ? <><b className={g.bos > g.opp ? "win" : ""}>{g.bos > g.opp ? "W" : "L"}</b> {g.bos}–{g.opp}</> :
          g.status === "in" ? g.info + " · " + g.bos + "–" + g.opp : gameTime(g)}</strong>
        <ArrowUpRight size={17}/>
      </a>
    ))}
  </>;
}

export function TeamForm({games, offline}: {games: Game[]; offline: boolean}) {
  const [count, setCount] = useState(5);
  const [selected, setSelected] = useState<string>();
  const stretch = games.filter(g => g.status === "post" && !g.cup).slice(-count);
  if (!stretch.length) return null;

  const current = stretch.find(g => g.id === selected) || stretch[stretch.length-1];
  const wins = stretch.filter(g => g.bos > g.opp);
  const comfortable = wins.filter(g => g.bos - g.opp >= 10).length;
  const close = stretch.filter(g => Math.abs(g.bos - g.opp) <= 5);
  const best = Math.max(...stretch.map(g => Math.abs(g.bos - g.opp)));
  return <section className="insight form">
    <div className="row">
      <h2>How close were the games?</h2>
      <div className="options">
        {[5,10,0].map(n => <button key={n} aria-pressed={count === n} onClick={() => {
          setCount(n);
          setSelected(undefined);
        }}>{n ? "Last " + n : "Season"}</button>)}
      </div>
    </div>
    <p>Boston went <strong>{wins.length}–{stretch.length - wins.length}</strong> with {comfortable} double-digit {comfortable === 1 ? "win" : "wins"}.{" "}
      {close.length ? "In games decided by five points or less, the Celtics went " +
        close.filter(g => g.bos > g.opp).length + "–" + close.filter(g => g.bos < g.opp).length + "."
        : "Every game finished at least six points apart."}</p>
    <div className={count ? "margins labeled" : "margins"} aria-label="Regular season points won or lost by, oldest game first">
      {stretch.map(g => <button key={g.id} aria-pressed={g.id === current.id}
        aria-label={gameDate(g) + " " + g.opponent + ", Boston " + (g.bos > g.opp ? "won" : "lost") + " by " + Math.abs(g.bos-g.opp)}
        onClick={() => setSelected(g.id)}>
        <i className={g.bos > g.opp ? "positive" : "negative"}
          style={{height: Math.abs(g.bos-g.opp) / best * 46 + "%"}} />
        {count > 0 && <span>
          <Image src={logo(g.code)} unoptimized width={28} height={28} alt="" />
          {g.bos > g.opp ? "+" : "−"}{Math.abs(g.bos-g.opp)}
        </span>}
      </button>)}
    </div>
    <div className="row">
      <p>Regular season · Select a bar for the score{offline && " · Dec 15 snapshot"}</p>
      <a className="more" href={gameUrl(current)} target="_blank" rel="noreferrer" aria-live="polite">
        {gameDate(current)} · BOS {current.bos}–{current.opp} {current.code} <ArrowUpRight size={15}/>
      </a>
    </div>
  </section>;
}
