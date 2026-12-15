"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, ArrowUpRight, Pause, Play } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Save } from "./navigation";
import { Cards, Heading } from "./cards";
import { covers, stories, storyUrl } from "./stories";

export default function Cover() {
  const [current, setCurrent] = useState(0);
  const [running,run]=useState(true);
  const [hover,over]=useState(false);
  const [motion,enable]=useState(false);
  useEffect(()=>{
    const media=matchMedia("(prefers-reduced-motion: reduce)");
    const update=()=>enable(!media.matches);
    update();
    media.addEventListener("change",update);
    return ()=>media.removeEventListener("change",update);
  },[]);
  useEffect(()=>{
    if(!running||!motion||hover)return;
    const timer=setInterval(()=>{
      if(!document.hidden)setCurrent(i=>(i+1)%covers.length);
    },9000);
    return ()=>clearInterval(timer);
  },[running,motion,hover]);
  const start = useRef<number | null>(null);
  const {story, lines} = covers[current];
  function move(step: number) {
    run(false);
    setCurrent(i => (i + step + covers.length) % covers.length);
  }
  return (
    <>
    <section className="cover" data-art={story.art} aria-label="Featured stories" aria-roledescription="carousel"
      onMouseEnter={()=>over(matchMedia("(hover: hover)").matches)} onMouseLeave={()=>over(false)} onFocus={e=>{if(e.target.matches(":focus-visible"))run(false)}}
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
        <div className="coverBody" aria-live={running&&motion?"off":"polite"} aria-atomic="true">
          <div className="eyebrow"><b>Featured story</b><span/> {story.category}</div>
          <h1 key={story.slug}>{lines[0]} <strong>{lines[1]}</strong></h1>
          <p>{story.intro}</p>
          <div className="actions">
            <Link className="primary" href={storyUrl(story)}>Read story <ArrowUpRight size={20} strokeWidth={2.4}/></Link>
            <Save story={story} />
          </div>
        </div>
        <div className="pager">
          <div className="track">
            {covers.map(({ story: s }, i) => <button key={s.slug} aria-label={"Show featured story " + (i+1)}
              aria-pressed={i === current} onClick={() => {run(false);setCurrent(i)}}><i/></button>)}
          </div>
          {motion&&<button className="circle autoplay" aria-label={running?"Pause featured stories":"Play featured stories"} onClick={()=>run(!running)}>{running?<Pause size={15}/>:<Play size={15}/>}</button>}
          <button className="circle" onClick={() => move(-1)} aria-label="Previous story"><ChevronLeft/></button>
          <button className="circle" onClick={() => move(1)} aria-label="Next story"><ChevronRight/></button>
        </div>
      </div>
    </section>
    <section className="headlines" onMouseEnter={()=>over(matchMedia("(hover: hover)").matches)} onMouseLeave={()=>over(false)}
      onFocus={e=>{if(e.target.matches(":focus-visible"))run(false)}}>
      <Heading link="news" text="View all">The Latest</Heading>
      <Cards items={stories.filter(s=>s.slug!==story.slug).slice(0,3)} digest />
    </section>
    </>
  );
}
