import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { Save } from "./navigation";
import { storyUrl, type Story } from "./stories";

export function Cards({ items, digest = false }: { items: Story[]; digest?: boolean }) {
  return <div className={digest ? "digest" : "tiles"}>
    {items.map(s => <article className="tile" key={s.slug}>
      <Link href={storyUrl(s)}>
        <div className="thumb">
          <Image unoptimized width={835} height={469} src={"/celtics/"+s.art+".webp"} alt="" />
          {!digest && <small>{s.category}</small>}
        </div>
        <div>
          {digest ? <div className="meta"><small>{s.category}</small> · {s.date.split(",")[0]}</div>
            : <div className="meta">{s.date}{s.label && <span> · {s.label}</span>}</div>}
          <h3>{s.title}</h3>
        </div>
      </Link>
      {!digest && <Save story={s} />}
    </article>)}
  </div>;
}

export function Heading({ children, link, text }: {children: React.ReactNode; link?: string; text?: string}) {
  return <div className="row heading">
    <h2>{children}</h2>
    {link && <Link className="more" href={"/celtics/" + link}>{text} <ArrowRight size={16} /></Link>}
  </div>;
}
