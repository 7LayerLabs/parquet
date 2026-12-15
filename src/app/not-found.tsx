import Link from "next/link";

export default function NotFound() {
  return <main style={{padding:"12vh 6vw",fontFamily:"var(--font-sans)"}}>
    <h1>Page not found</h1>
    <p style={{marginTop:16}}>Try the <Link style={{color:"#3ced8a"}} href="/celtics/news">Parquet story archive</Link>.</p>
  </main>;
}
