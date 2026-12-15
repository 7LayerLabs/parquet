"use client";

import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight, ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Save } from "./navigation";
import { covers, storyUrl } from "./stories";

export default function Cover() {
  const [current, setCurrent] = useState(0);
  const start = useRef<number | null>(null);
  const {story, lines} = covers[current];
  function move(step: number) {
    setCurrent(i => (i + step + covers.length) % covers.length);
  }
  return (
    <section className="cover" aria-label="Featured stories" aria-roledescription="carousel"
      onTouchStart={e => { start.current = e.touches[0].clientX; }}
      onTouchEnd={e => {
        if (start.current === null) return;
        const shift = e.changedTouches[0].clientX - start.current;
        if (Math.abs(shift) > 55) move(shift < 0 ? 1 : -1);
        start.current = null;
      }}>
      <div className="coverArt" key={story.art}>
        <Image src={"/celtics/" + story.art + ".webp"} unoptimized alt="" fill priority />
      </div>
      <div className="coverFrame">
        <div className="coverBody" aria-live="polite" aria-atomic="true">
          <div className="eyebrow"><b>Featured story</b><span/> {story.category}</div>
          <h1 key={story.slug}>{lines[0]} <strong>{lines[1]}{current !== 1 && "."}</strong></h1>
          <p>{story.intro}</p>
          <div className="actions">
            <Link className="primary" href={storyUrl(story)}>Read story <ArrowUpRight size={20} strokeWidth={2.4}/></Link>
            <Save story={story} />
          </div>
        </div>
        <div className="pager">
          <div className="track">
            {covers.map(({ story: s }, i) => <button key={s.slug} aria-label={"Show featured story " + (i+1)}
              aria-pressed={i === current} onClick={() => setCurrent(i)}><i/></button>)}
          </div>
          <button className="circle" onClick={() => move(-1)} aria-label="Previous story"><ChevronLeft/></button>
          <button className="circle" onClick={() => move(1)} aria-label="Next story"><ChevronRight/></button>
        </div>
      </div>
    </section>
  );
}
