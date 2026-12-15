"use client";

import { useEffect, useState } from "react";

export function Chapters({titles}: {titles: string[]}) {
  const [active,setActive] = useState(0);
  useEffect(()=>{
    const blocks = Array.from(document.querySelectorAll<HTMLElement>(".pq .prose section"));
    const track = document.querySelector<HTMLElement>(".pq .readingBar");
    const update = ()=>{
      const limit=window.innerHeight*.3;
      const passed=blocks.filter(el=>el.getBoundingClientRect().top<=limit).length;
      setActive(Math.max(0,passed-1));
      const end=blocks.at(-1)?.getBoundingClientRect().bottom || 0;
      if(track) track.style.transform="scaleX("+Math.min(1,window.scrollY/Math.max(1,window.scrollY+end-window.innerHeight))+")";
    };
    update();
    window.addEventListener("scroll",update,{passive:true});
    return ()=>window.removeEventListener("scroll",update);
  },[]);
  return <aside className="chapters">
    <div className="readingBar"/>
    <div className="stickyReader">
      <small>In this story</small>
      {titles.map((name,i)=><button key={name} aria-current={active===i?"location":undefined} onClick={()=>{
        const el = document.getElementById("chapter-"+i);
        el?.scrollIntoView({behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth"});
        el?.focus({preventScroll:true});
      }}><span>{String(i+1).padStart(2,"0")}</span>{name}</button>)}
    </div>
  </aside>;
}
