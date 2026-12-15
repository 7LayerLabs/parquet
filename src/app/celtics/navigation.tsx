"use client";

import { Bookmark, Menu, Search, X, ArrowUpRight, ChevronDown, MessageCircle } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, useContext, useEffect, useRef, useState } from "react";
import {dateLabel} from "./day";
import { stories, storyUrl, type Story } from "./stories";

const pages = ["Home", "News", "Games", "Rumors", "Draft Room", "Roster", "Analytics", "War Room", "Morning Brief", "History", "Culture", "Fans", "Schedule", "Ask Ferry"];
const pageUrl = (name: string) => name === "Home" ? "/celtics" : "/celtics/" + (name==="War Room"?"war-room":name==="Ask Ferry"?"ferry":name.toLowerCase().split(" ")[0]);
const key = "parquet.saved";
const Library = createContext<{saved: string[]; toggle: (slug: string) => void; temporary: boolean}>({
  saved: [], toggle: () => {}, temporary: false,
});

export function LibraryProvider({ children }: { children: React.ReactNode }) {
  const [saved, setSaved] = useState<string[]>([]);
  const [temporary, setTemporary] = useState(false);
  useEffect(() => {
    function read() {
      try {
        const data = JSON.parse(localStorage.getItem(key) || "[]");
        if (Array.isArray(data)) setSaved(data);
      } catch { setTemporary(true); }
    }
    read();
    window.addEventListener("storage", read);
    return () => window.removeEventListener("storage", read);
  }, []);
  function toggle(slug: string) {
    const next = saved.includes(slug) ? saved.filter(s => s !== slug) : [slug, ...saved];
    setSaved(next);
    try { localStorage.setItem(key, JSON.stringify(next)); }
    catch { setTemporary(true); }
  }
  return <Library.Provider value={{ saved, toggle, temporary }}>{children}</Library.Provider>;
}

export function Save({ story }: { story: Story }) {
  const { saved, toggle } = useContext(Library);
  const active = saved.includes(story.slug);
  const action = active ? "Remove from saved" : "Save story";
  return <button type="button" className="circle save" aria-label={action + " — " + story.title}
    aria-pressed={active} title={action} onClick={() => toggle(story.slug)}>
    <Bookmark size={19} fill={active ? "currentColor" : "none"} />
  </button>;
}

export function Brand() {
  return <Link href="/celtics" className="brandmark" aria-label="Parquet home">
    <Image unoptimized width={48} height={48} src="/celtics/shamrock.svg" alt="" />
    <span>Parquet</span>
  </Link>;
}

export function Header({record, offline}: {record: string; offline: boolean}) {
  const {saved, temporary} = useContext(Library);
  const pathname = usePathname();
  const [drawer, setDrawer] = useState<"search" | "saved" | "menu">("search");
  const [query, setQuery] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const field = useRef<HTMLInputElement>(null);
  function open(type: typeof drawer) {
    setDrawer(type);
    setQuery("");
    dialog.current?.showModal();
    if (type === "search") requestAnimationFrame(() => field.current?.focus());
  }

  const links = pages.map(name => (
    <Link key={name} href={pageUrl(name)} aria-current={pathname === pageUrl(name) || (name==="Home" && pathname==="/") ? "page" : undefined}
      onClick={() => dialog.current?.close()}>{name}</Link>
  ));
  const results = drawer === "saved"
    ? saved.flatMap(slug => stories.filter(s => s.slug === slug))
    : stories.filter(s => [s.category,s.title,s.intro,...s.sections.flat()].join(" ").toLowerCase().includes(query.trim().toLowerCase()));
  return (
    <header>
      <div className="wrap bar">
        <Brand />
        <nav aria-label="Main">{links.slice(0,8)}
          <button className="moreMenu" aria-label="More sections" onClick={()=>open("menu")}>More <ChevronDown size={15}/></button>
        </nav>
        <div className="tools">
          <Link href="/celtics/ferry" className="askLink" aria-label="Ask Ferry"><MessageCircle size={17}/><span>Ask Ferry</span></Link>
          <button onClick={() => open("search")} aria-label="Search stories"><Search /></button>
          <button onClick={() => open("saved")} aria-label="Saved stories"><Bookmark />
            {saved.length > 0 && <i/>}
          </button>
          <Link className="record" href="/celtics/schedule" title={offline ? "Record on "+dateLabel : "2026–27 season record"}>
            <Image unoptimized width={33} height={33} src="/celtics/teams/bos.webp" alt="Boston Celtics" />
            {record.replace("-", "–")}{offline && "*"}
          </Link>
          <button className="mobile" onClick={() => open("menu")} aria-label="Open navigation"><Menu /></button>
        </div>
      </div>
      <dialog ref={dialog} aria-labelledby="drawer-heading" onClick={e => {
        if (e.target === e.currentTarget) dialog.current?.close();
      }}>
        <div className="drawer">
          <div className="row">
            <h2 id="drawer-heading">{drawer === "search" ? "Search Parquet" : drawer === "saved" ? "Saved stories" : "Menu"}</h2>
            <button className="circle" onClick={() => dialog.current?.close()} aria-label="Close"><X size={20} /></button>
          </div>
          {drawer === "menu" ? <nav aria-label="All sections">{links}</nav> :
            <>
              {drawer === "search" ?
                <label className="field"><Search size={20}/><input ref={field} type="search" aria-label="Search stories"
                  placeholder="Search players, stories, topics…" value={query} onChange={e => setQuery(e.target.value)}/></label>
                : <p>{temporary ? "Saved for this visit only." : "Your reading list on this device."}</p>}
              {results.length === 0 && <p role="status">{drawer === "saved"
                ? "Tap the bookmark on a story to save it here." : "No stories found. Try “Tatum” or “draft”."}</p>}
              {results.map(s => <div key={s.slug} className="result">
                <Link href={storyUrl(s)} onClick={() => dialog.current?.close()}>
                  <Image unoptimized src={"/celtics/"+s.art+".webp"} width={98} height={65} alt=""/>
                  <span><small>{s.category}</small>{s.title}</span>
                </Link>
                {drawer === "saved" ? <Save story={s} /> : <ArrowUpRight size={18} />}
              </div>)}
            </>}
        </div>
      </dialog>
    </header>
  );
}
