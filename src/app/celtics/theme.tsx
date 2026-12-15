"use client";
import { useEffect,useState } from "react";
import { Sun, Moon } from "lucide-react";

export function ThemeSwitch(){
  const [day,set]=useState(false);
  function render(light:boolean){
    document.documentElement.classList.toggle("pq-day",light);
    set(light);
  }
  useEffect(()=>{
    function sync(){try{render(localStorage.getItem("parquet.light")==="yes")}catch{}}
    const frame=requestAnimationFrame(sync);
    window.addEventListener("storage",sync);
    return ()=>{cancelAnimationFrame(frame);window.removeEventListener("storage",sync)};
  },[]);
  return <button className="themeSwitch" aria-pressed={day} onClick={()=>{
    render(!day);try{localStorage.setItem("parquet.light",day?"no":"yes")}catch{}
  }}>{day?<Moon size={16}/>:<Sun size={16}/>}{day?"Dark articles":"Light articles"}</button>
}
