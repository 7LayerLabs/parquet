// Both the December archive and the in-game view use the same ESPN summary parser.
type Box = {
  header: { id: string; competitions: {
    status: {type:{state:string; shortDetail:string}};
    competitors: {team:{abbreviation:string}; homeAway:string; score:string; linescores?:{displayValue:string}[]}[];
  }[] };
  boxscore?: {
    players?: {team:{abbreviation:string};statistics:{labels:string[]; athletes:{
      athlete:{id:string;displayName:string};starter:boolean; didNotPlay:boolean; stats:string[];
    }[]}[]}[];
    teams?: {team:{abbreviation:string};statistics:{name:string;displayValue:string}[]}[];
  };
  plays?: {scoringPlay:boolean; awayScore:number;homeScore:number;period:{number:number};clock:{displayValue:string};participants?:{athlete:{id:string}}[]}[];
};

export type Point = [quarter:number, clock:string, boston:number, opponent:number, scorer:string];
export type Line = [id:string,name:string,start:number,min:number,pts:number,reb:number,ast:number,fg:string,three:string,plusMinus:string,
  blk:number,stl:number,to:number,fta:number];
export type Recap = {
  id:string; status:string;info:string; score:number[];quarters:number[][];
  lines:Line[][];chart:Point[];fast:number[];paint:number[];giveaways:number[];second:number[];
};

export function summarize(input: unknown): Recap {
  const data = input as Box;
  const game=data.header.competitions[0];
  const boston=game.competitors.find(c=>c.team.abbreviation==="BOS");
  const rival=game.competitors.find(c=>c.team.abbreviation!=="BOS");
  if(!boston || !rival) throw Error("Not a Boston game");
  const teams=[boston,rival];
  const lines=teams.map(({team})=>{
    const box=data.boxscore?.players?.find(t=>t.team.abbreviation===team.abbreviation)?.statistics?.[0];
    if(!box) return [];
    return (box.athletes||[]).filter(p=>!p.didNotPlay && p.stats?.length).map((p):Line=>{
      const value=(name:string)=>p.stats[box.labels.indexOf(name)] ?? "";
      return [p.athlete.id,p.athlete.displayName,Number(p.starter),value("MIN")==="--"?0:Number(value("MIN")||NaN),Number(value("PTS")||NaN),
        Number(value("REB")||NaN),Number(value("AST")||NaN),value("FG"),value("3PT"),value("+/-"),
        Number(value("BLK")||NaN),Number(value("STL")||NaN),Number(value("TO")||NaN),Number(value("FT").split("-")[1])];
    }).sort((a,b)=>b[4]-a[4]);
  });
  const home=boston.homeAway==="home";
  const chart:Point[]=(data.plays||[]).filter(p=>p.scoringPlay).map(p=>[
    p.period.number,p.clock.displayValue,home?p.homeScore:p.awayScore,home?p.awayScore:p.homeScore,
    p.participants?.[0]?.athlete?.id||""
  ]);
  const stat=(key:string)=>teams.map(({team})=>Number(data.boxscore?.teams?.find(t=>t.team.abbreviation===team.abbreviation)
    ?.statistics?.find(s=>s.name===key)?.displayValue ?? -1));
  return {
    id:data.header.id,status:game.status.type.state,info:game.status.type.shortDetail,
    score:teams.map(c=>Number(c.score||0)),
    quarters:teams.map(c=>(c.linescores||[]).map(q=>Number(q.displayValue))),
    chart, lines, fast:stat("fastBreakPoints"),paint:stat("pointsInPaint"),giveaways:stat("totalTurnovers"),second:stat("offensiveRebounds")
  };
}

export const period=(q:number)=>q<=4?"Q"+q:"OT"+(q-4);
export function elapsed([q,clock]:Point){
  const t=clock.split(":").map(Number);
  return Math.min(4,q)*720+Math.max(q-4,0)*300-(t.length===1?t[0]:t[0]*60+t[1]);
}

export function swing(chart:Point[], boston:boolean) {
  // A rolling four-minute window, clipped at the quarter boundary. For every
  // possible ending basket, subtract the score before the first qualifying make.
  let from=0,to=0,best=-Infinity;
  const lead=(p?:Point)=>p?p[2]-p[3]:0;
  let start=0;
  chart.forEach((p,i)=>{
    while(start<i && (p[0]!==chart[start][0] || elapsed(p)-elapsed(chart[start])>240)) start++;
    const gain=(boston?1:-1)*(lead(p)-lead(chart[start-1]));
    if(gain>best){best=gain;from=start;to=i}
  });
  return {from,to,before:chart[from-1]||([1,"12:00",0,0,""] as Point),after:chart[to]};
}
