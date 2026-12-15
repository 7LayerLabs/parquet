"use client";

import { useState } from "react";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { stories, storyUrl } from "./stories";

const comparisons = [
  {
    tab: "Tatum", title: "How do you win MVP on a cold night?",
    take: "Tatum missed all seven threes in the Cup final. He also collected 18 rebounds, so the Spurs rarely got a second look. Two days later in Brooklyn, he beat the Nets with his jumper.",
    labels: ["Cup final", "At Brooklyn"], rows: [["Points", 14, 36], ["Rebounds", 18, 6], ["Assists", 7, 11]], slug: "the-tatum-effect",
  },
  {
    tab: "Second chances", title: "How did Boston win shooting 35%?",
    take: "Every offensive rebound gives you another crack at the basket. Baylor Scheierman pulled down as many as the entire Spurs team in the Cup final. Boston also gave the ball away only five times.",
    labels: ["Celtics", "Spurs"], rows: [["Offensive rebounds", 17, 5]], slug: "baylor",
  },
  {
    tab: "Bench scoring", title: "Who picked up the slack with Tatum out?",
    take: "Boston’s bench outscored Washington’s by 35. That alone covered the entire 31-point margin on Monday. Scheierman had 25 by himself, one more than all the Wizards reserves combined.",
    labels: ["Celtics", "Wizards"], rows: [["Bench points", 59, 24]], slug: "white-wizards",
  },
] as const;

export function StatStory() {
  const [index, setIndex] = useState(0);
  const item = comparisons[index];
  return <div className="insight">
    <div className="options">
      {comparisons.map((option,i) => <button key={option.tab} aria-pressed={i === index} onClick={() => setIndex(i)}>{option.tab}</button>)}
    </div>
    <div className="explain" aria-live="polite">
      <div>
        <h3>{item.title}</h3>
        <p>{item.take}</p>
        <Link className="more" href={storyUrl(stories.find(s => s.slug === item.slug)!)}>Read the breakdown <ArrowRight size={16}/></Link>
      </div>
      <div className="chart">
        <div className="legend">{item.labels.map(label => <span key={label}>{label}</span>)}</div>
        {item.rows.map(([name,a,b]) => <div key={name} className="metric">
          <strong>{name}</strong>
          {[a,b].map((value,i) => <div key={item.labels[i]} aria-label={item.labels[i] + " " + value}>
            <i style={{width: (value / Math.max(a,b)) * 90 + "%"}} />{value}
          </div>)}
        </div>)}
      </div>
    </div>
  </div>;
}

// In these examples Boston holds No. 25 after San Antonio's swap rights.
export function PickSwap() {
  const [la, setLa] = useState(12);
  const [philly, setPhilly] = useState(5);
  const swap = la <= 16;
  const pick = swap && philly <= 8 ? Math.min(la,philly) : la;
  return <section className="insight">
    <small>2028 pick simulator</small>
    <div className="explain">
      <div>
        <h3>What did Boston get for Brown?</h3>
        <p>Suppose Boston holds No. 25 after the Spurs swap. Move the other picks to see what happens to that slot.</p>
        <Link href="/celtics/story/brown-picks" className="more">Read the trade terms <ArrowRight size={16}/></Link>
      </div>
      <div className="sliders">
        <label>Clippers pick <b>#{la}</b><input type="range" min={1} max={30} value={la} onChange={e => setLa(+e.target.value)} /></label>
        <label>76ers pick <b>#{philly}</b><input type="range" min={1} max={30} value={philly} onChange={e => setPhilly(+e.target.value)} /></label>
        <p aria-live="polite">{new Set([la,philly,25]).size < 3 ? "Choose a different slot for each team, including Boston." :
          swap ? "Boston moves up from No. 25 to No. " + pick + " in a swap with " + (pick === la ? "the Clippers." : "Philadelphia.") :
          "Boston keeps No. 25 and adds the Clippers’ No. " + pick + " pick."}</p>
      </div>
    </div>
  </section>;
}
