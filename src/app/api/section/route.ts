import { createHash, randomBytes } from "node:crypto";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { NextRequest, NextResponse } from "next/server";
import { getSeason } from "../../celtics/schedule";
import { cities, debates, fanNames, gradeOptions, winOptions } from "../../celtics/polls";

export const runtime = "nodejs";
const allowed = new Map(debates.map(d=>[d.id,d.options]));
const cookie="parquet-seat";
const hash=(key:string)=>createHash("sha256").update(key).digest("hex");
const nickname=(id:string)=>fanNames[parseInt(id[0],16)%fanNames.length]+" "+id.slice(1,5).toUpperCase();

async function serve(req:NextRequest){
  const write=req.method==="POST";
  if(write && (req.headers.get("origin")!==req.nextUrl.protocol+"//"+req.headers.get("host") || req.headers.get("content-type")!=="application/json"))
    return new NextResponse(null,{status:403});
  let body;
  if(write){
    const raw=await req.text();
    if(raw.length>512) return new NextResponse(null,{status:413});
    try {body=JSON.parse(raw);} catch {return new NextResponse(null,{status:400});}
  }
  const topic=String(write?body?.topic:req.nextUrl.searchParams.get("topic"));
  const {games}=await getSeason();
  const game=games.find(g=>"winner-"+g.id===topic||"grade-"+g.id===topic);
  const winner=topic.startsWith("winner-");
  const closed=game && (winner ? game.status!=="pre" || Date.now()>=Date.parse(game.date) : game.status!=="post");
  const choices=game?(winner?winOptions:gradeOptions):allowed.get(topic);
  if(!choices && topic!=="profile") return new NextResponse(null,{status:400});
  if(write && (closed || (choices ? !choices.includes(body.choice) : !(cities.includes(body.city)||body.city===""||body.erase===true))))
    return new NextResponse(null,{status:400});
  const existing=req.cookies.get(cookie)?.value;
  const token=existing && /^[a-f0-9]{64}$/.test(existing)?existing:randomBytes(32).toString("hex");
  const id=hash(token);
  // Single-host store. A read-only host explicitly falls back to local voting.
  const dir=process.env.PARQUET_DATA_DIR || join(process.cwd(),".parquet");
  let db;
  try {
    mkdirSync(dir,{recursive:true});
    const {DatabaseSync}=process.getBuiltinModule("node:sqlite") as typeof import("node:sqlite");
    db=new DatabaseSync(join(dir,"fans.db"));
    db.exec("PRAGMA busy_timeout=3000; CREATE TABLE IF NOT EXISTS votes (seat TEXT, topic TEXT, choice TEXT, PRIMARY KEY(seat,topic)); CREATE TABLE IF NOT EXISTS places (seat TEXT PRIMARY KEY, city TEXT)");
    if(write){
      if(choices)db.prepare("INSERT OR REPLACE INTO votes VALUES(?,?,?)").run(id,topic,body.choice);
      else if(body.erase===true){
        db.prepare("DELETE FROM votes WHERE seat=?").run(id);
        db.prepare("DELETE FROM places WHERE seat=?").run(id);
      } else if(body.city) db.prepare("INSERT OR REPLACE INTO places VALUES(?,?)").run(id,body.city);
      else db.prepare("DELETE FROM places WHERE seat=?").run(id);
    }
    const scores=new Map<string,{hits:number;total:number}>();
    if(!choices){
      const results=new Map(games.filter(g=>g.status==="post").map(g=>["winner-"+g.id,g.bos>g.opp?"Celtics":"Opponent"]));
      for(const v of db.prepare("SELECT seat,topic,choice FROM votes WHERE topic LIKE 'winner-%'").iterate()){
        const correct=results.get(String(v.topic));
        if(!correct)continue;
        const key=String(v.seat),score=scores.get(key)??{hits:0,total:0};
        score.total++; if(correct===v.choice)score.hits++;
        scores.set(key,score);
      }
    }
    const data=choices?{
      tally:Object.fromEntries(db.prepare("SELECT choice,COUNT(*) AS n FROM votes WHERE topic=? GROUP BY choice").all(topic).map(r=>[r.choice,r.n])),
      mine:db.prepare("SELECT choice FROM votes WHERE topic=? AND seat=?").get(topic,id)?.choice??"",closed:!!closed,
    }:{
      alias:nickname(id),city:db.prepare("SELECT city FROM places WHERE seat=?").get(id)?.city??"",
      places:db.prepare("SELECT city, COUNT(*) AS n FROM places GROUP BY city ORDER BY n DESC").all(),
      history:db.prepare("SELECT topic,choice FROM votes WHERE seat=? ORDER BY rowid DESC").all(id),
      leaders:Array.from(scores,([key,s])=>({alias:nickname(key),...s})).sort((a,b)=>b.hits-a.hits||a.total-b.total).slice(0,10),
    };
    const res=NextResponse.json(data,{headers:{"Cache-Control":"private, no-store"}});
    if(body?.erase===true)res.cookies.delete(cookie);
    else if(existing!==token&&(write||topic==="profile"))res.cookies.set(cookie,token,{httpOnly:true,secure:req.nextUrl.protocol==="https:",sameSite:"lax",path:"/",maxAge:31536000});
    return res;
  } catch {return NextResponse.json({local:true},{headers:{"Cache-Control":"no-store"}});}
  finally {db?.close();}
}

export {serve as GET,serve as POST};
