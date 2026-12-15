"use client";

import { useState } from "react";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import players from "./players.json";

const report: Record<string, [string,string]> = {
  "Jayson Tatum": ["The first decision", "Watch who takes the rebound and brings it up. When Tatum does both, the Celtics can run their first action before the other team sets its matchups."],
  "Derrick White": ["The second decision", "When the ball comes back out of a trap, White has a chance to shoot before the defense recovers. Monday’s nine assists also show what happens when opponents run him off the line."],
  "Payton Pritchard": ["A second organizer", "He can get the second group into a set and still be dangerous a few steps behind the arc when Tatum comes back. That flexibility moves him up the long-term list."],
  "Paul George": ["A closer on the wing", "The Cup final is his case in miniature. George can finish a possession Tatum starts and get a tough shot himself. Age makes that harder to project several seasons out."],
  "Neemias Queta": ["Space without a jump shot", "A hard screen buys White a step. A quick roll pulls a second defender toward the basket. Track which corner opens when Queta does both on the same trip."],
  "Baylor Scheierman": ["A shooter who follows the miss", "Against San Antonio he had five offensive boards. His threat to shoot puts a defender far from the basket, then he races that same guy back to the glass."],
  "Sam Hauser": ["The long closeout", "Watch the defender assigned to Hauser when Tatum drives. Every step that defender takes toward the rim is a step he has to win back when the pass goes out."],
  "Mitchell Robinson": ["Another chance at the rim", "If Robinson has inside position, even a contested layup can leave Boston with the ball. The tradeoff is fitting two Celtics near the rim without clogging the drive."],
  "Jordan Walsh": ["Cutting behind help", "A defender who turns to watch Tatum gives Walsh a window to cut. He scored the first five against Washington with a three and a tip."],
  "Hugo Gonzalez": ["Pressure off the bench", "González got four offensive rebounds in 16 minutes against Brooklyn. Follow the weak side when a shot goes up to see when he crashes and when he gets back."],
  "Luka Garza": ["A different look at center", "Garza can drag a bigger defender up the floor. Watch how often the lane clears when he steps out after screening for a guard."],
  "Ron Harper Jr.": ["Making the next pass", "Watch his first catch against a rotating defense. A quick pass to a teammate with a better angle can be worth more than forcing up a difficult shot."],
  "Mike Conley": ["Changing the tempo", "Watch the pace of the first screen with Conley running the offense. His small sample makes a hot shooting stretch an especially shaky basis for projecting next year."],
  "Chris Cenac Jr.": ["Getting back to the roller", "The exciting play is a block. The repeatable one is getting high enough to slow a guard, then getting back to the big before the pass arrives."],
  "Devin Carter": ["Staying in front", "Track how often he can chase the ball handler over a screen without asking Boston’s center for help. Three games give us very little to judge him on."],
  "Dillon Mitchell": ["Finding a lane", "When his man helps off the ball, does Mitchell cut to the rim early enough to give the passer a target? Two appearances are a starting point."],
  "Amari Williams": ["Playing through the high post", "Look for handoffs and cutters around him. Three minutes on the floor tell us almost nothing about how his passing translates."],
};
const reasons: Record<string,string> = {
  "Jayson Tatum": "He creates more chances for teammates than anyone else on the roster. Even with a cold jumper, he’s the first player I’d build a possession around.",
  "Paul George": "The defense and shooting put him right behind Tatum today. Looking ahead, his age and two uneven seasons in Philadelphia make it harder to count on the same minutes.",
  "Derrick White": "White’s secondary playmaking and three years of steady minutes push him ahead of George over the longer stretch.",
  "Neemias Queta": "His finishing has made a real difference this season. There are fewer minutes in his career to tell us how long he’ll sustain it.",
  "Payton Pritchard": "A guard who can make his own shot and rarely misses a game is easier to plan around. That’s worth two places here.",
  "Baylor Scheierman": "His rebounding gets him into the top six. The longer view needs more evidence that he can score against starting lineups.",
  "Hugo Gonzalez": "He’s already an active rebounder and defender at 20. More consistent shooting would give him a way up either list.",
  "Sam Hauser": "Having a reliable shooter available almost every night matters more over a full season, even if he needs a teammate to create the look.",
  "Luka Garza": "The passing buys him minutes at center. The question on both lists is whether he can finish enough defensive possessions with a rebound.",
  "Jordan Walsh": "His work on the glass travels. Creating his own shot is still the difference between a rotation role and a bigger one.",
  "Mitchell Robinson": "He finishes around the rim, but he played only 46% of games over the previous three seasons. The forecast has to account for the nights he’s out.",
  "Mike Conley": "There were just 88 minutes to judge on December 6. At age 39, projecting those good stretches across two seasons is a tough ask.",
  "Chris Cenac Jr.": "He was already collecting defensive boards in limited minutes. Being the youngest Celtic gives him more room to improve.",
  "Ron Harper Jr.": "A small role makes this a shaky estimate. The forecast also weighs his limited production in previous seasons.",
  "Devin Carter": "Ferry had only 16 minutes to go on. His draft position and his early NBA results pull in opposite directions.",
  "Dillon Mitchell": "His college defense at St. John’s tells us more about his future than the two minutes he’d played by December 6.",
  "Amari Williams": "He hadn’t played an NBA minute at the cutoff. The higher projection comes from his defense and rebounding at Kentucky.",
};

const rate = (total: number, games: number) => (total/games).toFixed(1);

export function Roster() {
  const [view,setView] = useState(0);
  const [name,setName] = useState("Jayson Tatum");
  const chosen = players.find(p => p.name===name)!;
  const list = [...players].sort((a,b)=>view===0 ? a.now-b.now : view===1 ? a.next-b.next : b.minutes-a.minutes);
  const tries = chosen.fga + .44 * chosen.fta;
  return <>
    <p className="lead">Who helps tonight? Who would you count on through next season? Compare Ferry’s rankings for all 17 Celtics.</p>
    <div className="options">
      {["This season","Long term","Full roster"].map((t,i) => <button key={t} aria-pressed={i===view} onClick={()=>setView(i)}>{t}</button>)}
    </div>
    <section className="rosterGrid">
      <div className="depth">
        <div className="depthLabels"><small>{view===2?"By minutes":"Ferry’s board · Dec 6"}</small><span>Now</span><span>Next</span></div>
        {list.map(p=><button key={p.id} aria-pressed={p.name===chosen.name} onClick={()=>setName(p.name)}>
          <Image alt="" width={64} height={47} src={"/celtics/players/"+p.id+".webp"} unoptimized />
          <strong>{p.name}</strong>
          <span className={view===0?"rank":""} aria-label={"This season "+p.now}>{p.now}</span>
          <span className={view===1?"rank":""} aria-label={"Long term "+p.next}>{p.next}</span>
        </button>)}
      </div>
      <div className="playerFocus paperPanel" aria-live="polite">
        <div className="playerHero">
          <div><small>Boston · #{chosen.num} · {chosen.position}</small><h2>{chosen.name}</h2>
            <p>Now #{chosen.now} · Next #{chosen.next}</p></div>
          <Image unoptimized width={316} height={230} alt="" src={"/celtics/players/"+chosen.id+".webp"} />
        </div>
        <div className="playerLine">{[["Points",chosen.pts],["Rebounds",chosen.reb],["Assists",chosen.ast],["Blocks",chosen.blk],["Steals",chosen.stl]].map(([t,n])=>
          <div key={t}><b>{rate(Number(n),chosen.games)}</b>{t}</div>)}</div>
        <p className="meta">Per game · {chosen.games} {chosen.games===1?"appearance":"appearances"} through Dec 14 · Regular season</p>
        <h3>{report[name][0]}</h3>
        <p>{report[name][1]}</p>
        <p>{reasons[name]}</p>
        <details key={name}>
          <summary>What’s behind the numbers?</summary>
          {tries > 0 ? <p>Boston got about <strong>{(chosen.pts/tries).toFixed(2)} points</strong> each time {name.split(" ").slice(1).join(" ")} tried to score. That’s {(50*chosen.pts/tries).toFixed(1)}% true shooting. We estimate those chances from {chosen.fga} field goal attempts plus 44% of his {chosen.fta} free throws, since one foul often sends a shooter to the line twice.</p>
            : <p>He has yet to attempt a shot or a free throw, so there’s no shooting percentage to judge.</p>}
          <p>He’s set up {chosen.ast} baskets and committed {chosen.to} turnovers in {chosen.minutes} minutes. A pass that leads to a missed shot never makes the assist column.</p>
          {chosen.games<10 && <p>Fewer than ten appearances. Treat this as a first look.</p>}
        </details>
        <a className="more" href={"https://www.espn.com/nba/player/_/id/"+chosen.id} target="_blank" rel="noreferrer">ESPN player profile <ArrowUpRight size={16}/></a>
      </div>
    </section>
    <details>
      <summary>How Ferry ranked the roster</summary>
      <p>Now covers the first 23 games through December 6. Scoring and defense each carry 25%, creating chances and lineup performance each carry 15%, and rebounding and availability each carry 10%. Short stints get less weight.</p>
      <p>Next estimates the rest of this season and next season. Ferry adds age, playing time, three years of performance and, for newer players, college and draft history. The gap between columns shows how that longer view changes the order.</p>
      <p>Ferry used NBA tracking via NBA RAPM, Basketball Reference, ESPN and Bart Torvik. Drive data was missing, and the weights haven’t been tested against historical seasons. Per-game figures above use 26 ESPN regular-season box scores through December 14, excluding the Cup final.</p>
    </details>
  </>;
}
