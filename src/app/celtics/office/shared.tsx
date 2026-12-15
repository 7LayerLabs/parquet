"use client";

import { useCallback, useMemo, useState, useSyncExternalStore } from "react";
import { Check, Copy } from "lucide-react";

function listen(update:()=>void) {
  window.addEventListener("storage",update);
  window.addEventListener("parquet-office",update);
  window.addEventListener("popstate",update);
  return ()=>{
    window.removeEventListener("storage",update);
    window.removeEventListener("parquet-office",update);
    window.removeEventListener("popstate",update);
  };
}
const blank = () => "";
const readSearch = () => window.location.search;

export function useShared<T>(key:string, validate:(value:unknown)=>value is T) {
  const search = useSyncExternalStore(listen,readSearch,blank);
  return useMemo(()=>{
    try {
      const raw = new URLSearchParams(search).get(key);
      if(!raw || raw.length>1400)return;
      const value = JSON.parse(raw);
      if(validate(value)) return value;
    } catch { /* A broken link falls back to the example. */ }
  },[search,key,validate]);
}

// Per-device records only. Keep the interactive tools usable when storage is denied.
export function useCollection<T>(name:string, validate:(item:unknown)=>item is T) {
  const key = "parquet.office.v1."+name;
  const read=useCallback(()=>{
    try { return window.localStorage.getItem(key) || ""; }
    catch { return ""; }
  },[key]);
  const raw=useSyncExternalStore(listen,read,blank);
  const [temporary,setTemporary]=useState<T[]>();
  const items=useMemo(()=>{
    try {
      const values=JSON.parse(raw||"[]");
      if(Array.isArray(values))return values.filter(validate);
    } catch { /* Ignore corrupt browsing data. */ }
    return [] as T[];
  },[raw,validate]);
  function save(list:T[]) {
    try {
      window.localStorage.setItem(key,JSON.stringify(list));
      setTemporary(undefined);
      window.dispatchEvent(new Event("parquet-office"));
    } catch { setTemporary(list); }
  }
  return {items:temporary||items, save, temporary:!!temporary};
}

export function CopyLink({param,value,label,summary}:{param:string;value:unknown;label:string;summary:string}) {
  const [feedback,setFeedback]=useState<{id:string;message:string;fallback?:string}>();
  const id=JSON.stringify(value);
  const current=feedback?.id===id?feedback:null;
  async function copy(){
    const file=window.location.protocol==="file:";
    const url=new URL(param==="deal"?"/celtics/war-room":"/celtics/draft",window.location.href);
    url.searchParams.set(param,id);
    if(param==="mock") url.hash="mock-builder";
    const text=file?summary:url.toString();
    try {
      await navigator.clipboard.writeText(text);
      setFeedback({id,message:file?"Summary copied":"Link copied"});
    } catch {
      setFeedback({id,message:"Select and copy",fallback:text});
    }
  }
  return <div className="fo-share">
    <button type="button" className="fo-control" onClick={copy}>
      {current&&!current.fallback?<Check size={16}/>:<Copy size={16}/>}{current?.message||label}
    </button>
    {current?.fallback && <textarea readOnly rows={3} aria-label="Copy manually" value={current.fallback} onFocus={e=>e.target.select()}/>}
  </div>;
}
