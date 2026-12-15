// Public basketball data only. Stage a candidate before touching the checked-in edition.
import {readFileSync, writeFileSync, mkdirSync} from "node:fs";
import {strict as assert} from "node:assert";
import {verifyEdition} from "./verify-edition.mjs";
import {join} from "node:path";
import {summarize} from "../src/app/celtics/courtside/recap.ts";

const source="src/app/celtics", stage=".scout";
const read=(file,dir=source)=>JSON.parse(readFileSync(join(dir,file),"utf8"));
const eastern=new Intl.DateTimeFormat("sv-SE",{timeZone:"America/New_York"});
const day=eastern.format(new Date());
const base="https://site.api.espn.com/apis/";
const api="site/v2/sports/basketball/nba/";
const files=["daily.json","schedule.json","courtside/archive.json","edition.json","players.json"];
function write(file,data,dir=stage){
  const lines=arr=>arr.map(x=>"    "+JSON.stringify(x)).join(",\n");
  const text=file==="players.json" ? '[\n'+data.map(p=>"  "+JSON.stringify(p)).join(",\n")+'\n]' :
    file==="schedule.json" ? '{\n  "record": "'+data.record+'",\n  "games": [\n'+lines(data.games)+'\n  ]\n}' :
    JSON.stringify(data,null,file.includes("archive")?0:2);
  writeFileSync(join(dir,file),text+"\n");
}
async function load(suffix){
  const r=await fetch(base+suffix,{signal:AbortSignal.timeout(15000),redirect:"error"});
  if(!r.ok)throw Error("ESPN "+suffix+" returned "+r.status);
  return r.json();
}
// Re-sum each game once, including newly acquired box scores. Re-running
// Scout on the same day must never add a second copy of a performance.
function playerTotals(roster,season,archive) {
  const zero={games:0,minutes:0,pts:0,reb:0,ast:0,blk:0,stl:0,to:0,fga:0,fta:0};
  const list=roster.map(p=>({...p,...zero}));
  const byId=new Map(list.map(p=>[p.id,p]));
  assert.equal(byId.size,list.length,"Duplicate player ID in players.json");
  for (const g of season.games.filter(g=>g.status==="post"&&!g.cup)) {
    const lines=archive[g.id]?.lines?.[0];
    assert(lines?.length>=5,"Missing Boston box score for "+g.id);
    const seen=new Set();
    for(const [id,name,,minutes,pts,reb,ast,fg,,,blk,stl,to,fta] of lines) {
      const row=byId.get(id);
      assert(row,"Roster change in "+g.id+" ("+name+"). Review players.json, headshots and rankings before publishing.");
      assert(!seen.has(id),"Duplicate Boston player in "+g.id);
      seen.add(id);
      assert.match(fg,/^\d+-\d+$/,"Missing shot attempts for "+name+" in "+g.id);
      const stats={games:1,minutes,pts,reb,ast,blk,stl,to,fga:Number(fg.split("-")[1]),fta};
      for(const [key,value] of Object.entries(stats)) {
        assert(Number.isInteger(value)&&value>=0,"Invalid "+key+" for "+name+" in "+g.id);
        row[key]+=value;
      }
    }
  }
  return list;
}
function validate(snapshot,season,archive,players) {
  const {east,record}=snapshot;
  assert.match(snapshot.day,/^\d{4}-\d\d-\d\d$/);
  assert.equal(eastern.format(new Date(snapshot.checked)),snapshot.day);
  assert.equal(snapshot.record,season.record);
  assert.deepEqual(east.map(t=>t.rank),Array.from({length:15},(_,i)=>i+1));
  assert.equal(new Set(snapshot.board.map(g=>g.id)).size,snapshot.board.length);
  for(const g of snapshot.board){
    assert(/^\d+$/.test(g.id)&&g.away&&g.home&&g.away!==g.home);
    assert.equal(eastern.format(new Date(g.date)),snapshot.day,"Game outside today’s Eastern slate");
  }
  for(const p of snapshot.availability){
    assert(p.name&&p.status&&Number.isFinite(Date.parse(p.updated)),"Incomplete injury record");
  }
  assert.equal(east.length,15);
  assert.equal(new Set(east.map(t=>t.code)).size,15);
  assert.equal(east.find(t=>t.code==="BOS").record,record,"Standings disagree with schedule");
  const ids=new Set(season.games.map(g=>g.id));
  assert.equal(ids.size,season.games.length);
  assert.equal(season.games.filter(g=>!g.cup).length,82);
  const played=season.games.filter(g=>g.status==="post"&&!g.cup);
  const w=played.filter(g=>g.bos>g.opp).length;
  assert.equal(record,w+"-"+(played.length-w),"Recount disagrees with Boston record");
  for(const g of season.games){
    assert(/^\d+$/.test(g.id)&&g.opponent&&Number.isFinite(Date.parse(g.date)));
    assert(["pre","post","in"].includes(g.status));
    if(g.status!=="post")continue;
    const a=archive[g.id];
    assert(a?.status==="post"&&g.bos!==g.opp&&g.bos>0&&g.opp>0,"Incomplete final "+g.id);
    assert.equal(a.id,g.id,"Mismatched archive game ID");
    assert.deepEqual(a.score,[g.bos,g.opp]);
    assert.deepEqual(a.quarters.map(q=>q.reduce((x,y)=>x+y,0)),a.score,"Quarter mismatch for "+g.id);
    assert.deepEqual(a.lines.map(team=>team.reduce((v,line)=>v+line[4],0)),a.score,"Box score mismatch for "+g.id);
  }
  assert.deepEqual(players,playerTotals(read("players.json"),season,archive),"Player totals disagree with the Boston game logs, or the roster changed");
}
function validateCopy(edition,snapshot) {
  assert.equal(edition.date,snapshot.day,"Editor date must match briefing");
  assert.deepEqual(Object.keys(edition).sort(),["date","debate","notes","title"]);
  assert.equal(new Set(edition.notes.map(n=>n.text.trim())).size,5,"Need five distinct notes");
  assert(edition.notes.length===5&&edition.title.length>=8&&edition.title.length<95);
  assert(edition.debate>=0&&edition.debate<4&&Number.isInteger(edition.debate));
  for(const note of edition.notes){
    assert.deepEqual(Object.keys(note).sort(),["href","label","source","text"]);
    assert(Object.values(note).every(v=>typeof v==="string"));
    assert(note.label.length>1&&note.text.length>=30&&note.text.length<=500&&note.source.length>1);
    const url=new URL(note.href);
    assert(url.protocol==="https:"&&!url.username&&!url.password&&/(^|\.)(nba.com|espn.com|basketball-reference.com|hoopsrumors.com|apnews.com|bostonglobe.com|boston.com|masslive.com|nesn.com|celticsblog.com|nytimes.com|yahoo.com|theathletic.com|nbcsportsboston.com|celticscrew.com)$/.test(url.hostname));
  }
  assert(!/dbtech45|\/hq\/|file:\/\/|@gmail|<script|secretRef|password|api[_-]?key/i.test(JSON.stringify(edition)));
}
if(process.argv.includes("--check")||process.argv.includes("--apply")){
  const apply=process.argv.includes("--apply");
  const [snapshot,season,archive,edition,players]=files.map(f=>read(f,apply?stage:source));
  validate(snapshot,season,archive,players);validateCopy(edition,snapshot);
  if(apply){
    assert.equal(snapshot.day,day,"Candidate has expired");
    assert(Date.now()>=Date.parse(snapshot.checked)&&Date.now()-Date.parse(snapshot.checked)<3*3600000,"Refresh data before publishing");
    assert(snapshot.day>=read("daily.json").day);
    const install=dir=>files.forEach((f,i)=>write(f,[snapshot,season,archive,edition,players][i],dir));
    verifyEdition(install);
    assert.equal(eastern.format(new Date()),day,"The Eastern date changed during verification");
    install(source);
  }
  console.log("Verified",snapshot.day,season.record,edition.notes.length,"sourced items");
} else {
  const [s,stand,injuries,slate,roster]=await Promise.all([
    load(api+"teams/bos/schedule?season=2027"),load("v2/sports/basketball/nba/standings?season=2027"),
    load(api+"injuries?team=2"),load(api+"scoreboard?dates="+day.replaceAll("-","")),load(api+"teams/bos/roster?season=2027")
  ]);
  assert.equal(s.requestedSeason.year,2027);assert.equal(injuries.team.displayName,"Boston Celtics");
  const previousPlayers=read("players.json");
  assert.equal(roster.team?.abbreviation,"BOS","Missing Boston roster");
  const fingerprint=rows=>rows.map(p=>p.id+":"+(p.jersey??p.num)).sort();
  assert.deepEqual(fingerprint(roster.athletes),fingerprint(previousPlayers),
    "Boston roster or jersey numbers changed. Review roster, headshots, ranks and game history before publishing.");
  const record=s.team.recordSummary;
  const games=s.events.map(e=>{
    const c=e.competitions[0],us=c.competitors.find(t=>t.team.abbreviation==="BOS"),them=c.competitors.find(t=>t!==us);
    const status=c.status.type.state;
    return {id:e.id,date:e.date,code:them.team.abbreviation,opponent:them.team.shortDisplayName,home:us.homeAway==="home",
      venue:c.venue.fullName,broadcast:c.broadcasts?.find(b=>b.type.shortName==="TV"&&b.market.type==="National")?.media.shortName??"",
      cup:!!c.notes?.some(n=>n.headline==="NBA Cup Championship"),status,info:status==="in"?c.status.type.shortDetail:"",
      bos:us.score?.value??0,opp:them.score?.value??0};
  });
  const season={record,games};
  const archive=read(files[2]);
  const previous=read("schedule.json");
  for(const old of previous.games.filter(g=>g.status==="post")){
    const updated=games.find(g=>g.id===old.id);
    assert(updated?.status==="post"&&old.bos===updated.bos&&old.opp===updated.opp,"Correction requires review "+old.id);
  }
  for(const g of games.filter(g=>g.status==="post"&&!archive[g.id])){
    assert(/^\d+$/.test(g.id));
    const a=summarize(await load(api+"summary?event="+g.id));
    assert.equal(a.id,g.id);
    archive[g.id]=a;
  }
  const east=stand.children.find(c=>c.name==="Eastern Conference").standings.entries.map(e=>{
    const stat=k=>e.stats.find(x=>x.name===k).displayValue;
    return {code:e.team.abbreviation,team:e.team.shortDisplayName,rank:Number(stat("playoffSeed")),record:stat("overall"),back:stat("gamesBehind"),streak:stat("streak")};
  }).sort((a,b)=>a.rank-b.rank);
  const board=slate.events.map(e=>{
    const t=e.competitions[0].competitors;
    return {id:e.id,date:e.date,away:t.find(x=>x.homeAway==="away").team.abbreviation,home:t.find(x=>x.homeAway==="home").team.abbreviation};
  });
  const availability=injuries.injuries.map(i=>({name:i.athlete.displayName,updated:i.date,status:
    i.shortComment?.match(/\b(probable|doubtful|questionable|ruled out|available to play)\b/i)?.[1]?.toLowerCase()||i.status}));
  const snapshot={day,checked:new Date().toISOString(),record,east,board,availability};
  const players=playerTotals(previousPlayers,season,archive);
  validate(snapshot,season,archive,players);
  mkdirSync(join(stage,"courtside"),{recursive:true});
  write(files[0],snapshot);write(files[1],season);write(files[2],archive);write(files[4],players);
  console.log(JSON.stringify({day,record,east:east.slice(0,5),availability,board,last:games.filter(g=>g.status==="post").at(-1),next:games.find(g=>g.status!=="post")},null,2));
  console.log("Staged in .scout. Add a sourced .scout/edition.json before applying.");
}
