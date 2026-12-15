import players from "../players.json";

export const TAX = 200_428_000;
export const APRON = 209_015_000;
export const CAP = 164_961_000;
export const SEASONS = ["2026–27","2027–28","2028–29","2029–30","2030–31"];

type Term = "player" | "team" | "mutual" | "non-guaranteed";
export type Contract = { name:string; id:string; position:string; pay:number[]; terms:Partial<Record<number,Term>>; note?:string };
function contract(name:string, pay:number[], terms:Contract["terms"]={}, note?:string): Contract {
  const {id,position} = players.find(p=>p.name===name)!;
  return { name, id, position, pay, terms, note };
}

// Cap charges in dollars. Years are indexed from 2026–27.
// https://www.celticscrew.com/contracts
export const boston = [
  contract("Jayson Tatum",[58456566,62786682,67116798,71446914],{3:"player"}),
  contract("Paul George",[54126380,56586670],{1:"player"}),
  contract("Derrick White",[30348000,32596000,34844000],{2:"player"},"A trade bonus could change the other team’s calculation."),
  contract("Mitchell Robinson",[15044000,15796200,16548400],{2:"player"}),
  contract("Sam Hauser",[10848215,11651785,12455356]),
  contract("Payton Pritchard",[7767857,8303571,21228200,22926456],{3:"mutual"},"His extension rules out a deal at this deadline. The last two salaries are estimates."),
  contract("Ron Harper Jr.",[3150752,3308290,3465828,3779359],{2:"non-guaranteed",3:"team"}),
  contract("Chris Cenac Jr.",[2988120,3137640,3287400,5930470],{2:"team",3:"team"}),
  contract("Hugo Gonzalez",[2923560,3062640,5528065],{2:"team"}),
  contract("Luka Garza",[2801346]),
  contract("Baylor Scheierman",[2744040,4952993]),
  contract("Neemias Queta",[2667944,12500000,13500000,14500000,15500000],{},"His extension raises his salary to $12.5M next season. Check his eligibility before building around him."),
  contract("Mike Conley",[2449421],{},"This is the cap charge on his veteran minimum. His actual salary is higher."),
  contract("Jordan Walsh",[2406205,5000000,5250000,5500000],{3:"team"},"His extension starts next season. Check timing and matching rules for both teams."),
];

export const total = (values:number[])=>values.reduce((sum,n)=>sum+n,0);
export const payroll = total(boston.map(p=>p.pay[0]));
export const money = (n:number)=>"$"+(Math.round(Math.abs(n)/10_000)/100).toFixed(2)+"M";
export const exact = (n:number)=>"$"+Math.abs(n).toLocaleString("en-US");

export type Partner = "Washington" | "Sacramento";
type Visitor = { name:string; pay:number[]; position:string; fit:string };
function target(name:string, position:string, salary:number, fit:string): Visitor {
  return {name,position,pay:[salary],fit};
}
export const partners: Record<Partner, { team:string; logo:string; source:string; base:number; players:Visitor[] }> = {
  Washington:{
    team:"Wizards", logo:"wsh", base:189471414, source:"https://www.shamsports.com/salaries/washington-wizards",
    players:[
      target("Anthony Davis","C",58456566,"Davis can finish the lob or erase one at the other end. Who plays the last five minutes beside him if Boston needs a shooter at every other spot?"),
      target("Trae Young","G",49488300,"Young creates an instant pick-and-roll offense. Can Boston keep him out of the action when the opponent hunts a switch?"),
      target("Alex Sarr","C",12370680,"Sarr would give Boston another long defender. Think about how often his man could leave him to help on Tatum."),
      target("Bilal Coulibaly","F",9240012,"Try Coulibaly on the opponent’s quickest wing. The test for his shooting is how far defenders sag when he waits in the corner."),
      target("Tre Johnson","G",8649600,"Johnson could spend the first half attacking second units. Would he hold up against starting guards after a switch?"),
      target("Bub Carrington","G",4900560,"Another ball handler could buy White a few minutes away from the ball. What becomes of Pritchard’s touches?"),
      target("Kyshawn George","F",3108000,"A bigger wing handling the ball can flip a matchup. Watch how he handles pressure at the top of the key."),
    ],
  },
  Sacramento:{
    team:"Kings", logo:"sac", base:200139640, source:"https://www.shamsports.com/salaries/sacramento-kings",
    players:[
      target("Domantas Sabonis","C",45472000,"Give Sabonis the ball at the elbow and send Tatum backdoor. Trading White to get him would put a lot of perimeter defense on the remaining guards."),
      target("Zach LaVine","G",48967380,"LaVine could supply shots when Tatum sits. Count how many possessions the Celtics would have to spend hiding a guard on defense."),
      target("De’Andre Hunter","F",24910714,"Hunter offers a big body on the wing. Could two lower-cost players split that assignment and preserve the bench?"),
      target("Keegan Murray","F",24137936,"Murray could stay in the corner until Tatum draws a crowd, then attack the closeout. Boston would be paying for that fit for years."),
      target("Malik Monk","G",20190035,"Monk could run pick-and-rolls against the second unit. A closing lineup with him and Pritchard would have to defend through two small guards."),
      target("Nique Clifford","G",3263400,"A second-unit wing can earn minutes by rebounding and moving the ball early. How often does he need a play called for him?"),
      target("Maxime Raynaud","C",2150917,"Raynaud adds a different option up front. Who gives up the minutes behind Queta?"),
    ],
  },
};

export const picks = ["Boston 2027 first","Philadelphia 2031 first","Boston 2033 first","Best of GS/MIL/OKC 2028 second"];
export type Proposal = { partner:Partner; out:number[]; incoming:number[]; picks:number[] };
export const davis:Proposal={partner:"Washington",out:[1],incoming:[0],picks:[]};
export const sabonis:Proposal={partner:"Sacramento",out:[2,3],incoming:[0],picks:[]};

export function isProposal(value:unknown):value is Proposal {
  if(!value||typeof value!=="object")return false;
  const {partner,out,incoming,picks:assets}=value as Proposal;
  const valid=(arr:unknown, n:number)=>Array.isArray(arr)&&arr.length===new Set(arr).size&&arr.every(i=>Number.isInteger(i)&&i>=0&&i<n);
  return (partner==="Washington"||partner==="Sacramento")&&valid(out,boston.length)&&!out.includes(5)&&valid(incoming,partners[partner].players.length)&&valid(assets,picks.length);
}

export function toggle(list:number[],i:number) {
  return list.includes(i) ? list.filter(n=>n!==i) : [...list,i];
}

// Ordinary simultaneous trade under the first apron, no exception balance.
// https://73-9.org/nba-trade-machine/how-it-works
function maxReturn(sent:number,after:number) {
  if(!sent || after>APRON)return sent;
  return Math.floor(Math.max(Math.min(sent*2+250_000, sent+9_096_000), sent*1.25+250_000));
}

export function assess(deal:Proposal) {
  const partner=partners[deal.partner];
  const sent=deal.out.map(i=>boston[i]);
  const acquired=deal.incoming.map(i=>partner.players[i]);
  const outgoing=total(sent.map(p=>p.pay[0]));
  const incoming=total(acquired.map(p=>p.pay[0]));
  const next=payroll-outgoing+incoming;
  const other=partner.base+outgoing-incoming;
  const count=boston.length-sent.length+acquired.length;
  const roster=[...boston.filter((_,i)=>!deal.out.includes(i)),...acquired];
  const complete=!!(sent.length&&acquired.length);
  const limit=maxReturn(outgoing,next);
  const theirLimit=maxReturn(incoming,other);
  const issues:string[]=[];
  if(complete){
    if(next>APRON) issues.push("Boston would exceed its hard cap by "+exact(next-APRON)+". Reduce incoming salary or send more out.");
    if(incoming>limit) issues.push("Boston would take back "+exact(incoming-limit)+" too much under ordinary salary matching.");
    if(outgoing>theirLimit) issues.push(deal.partner+" would take back "+exact(outgoing-theirLimit)+" too much under the same test.");
    if(count>15)issues.push("Boston would have to free "+(count-15)+" standard roster "+(count===16?"spot.":"spots."));
  }
  return {outgoing,incoming,next,other,count,roster,complete,issues,sent,acquired,limit,theirLimit};
}

export const assetYears = [
  ["2027","Own first","Boston controls its first outright. Ferry projects No. 25 on December 11.","Utah gets the earlier of Boston and Orlando. Phoenix gets the later one."],
  ["2028","Clippers fork","Boston keeps No. 1 if it wins the lottery. Otherwise San Antonio gets the better of the two teams’ picks. A Clippers pick at 17 or later adds a first. At 1–16 it becomes a swap, potentially including Philadelphia’s top-eight pick.","Boston receives the earliest of Golden State, Milwaukee and Oklahoma City. Its own second can go to the Spurs at 31–45 if Boston picks first, or to the Knicks at 46–60."],
  ["2029","Traded away","The Celtics’ first goes into a pool with Portland and Milwaukee. Washington receives the middle pick. Portland takes the other two.","Boston’s second goes to Oklahoma City."],
  ["2030","Own first","Boston has its first. After sending out the 2029 pick, keeping another first in this draft matters for future trades.","The Nets have Boston’s second. Boston gets the best of Phoenix, Portland and Washington, plus Charlotte’s pick only at 56–60."],
  ["2031","Two firsts","Boston holds its own first and Philadelphia’s unprotected first. A bad Sixers season would turn that second asset into a potential lottery ticket.","Utah gets the earlier of Cleveland and Boston. Boston gets the other and can add Houston’s second if it falls at 56–60."],
  ["2032","Frozen first","Boston holds the pick, but the league has frozen it through 2027–28. Keep it out of this season’s trade packages.","Boston owns its second."],
  ["2033","Own first","The last draft on this board. A distant first leaves considerable uncertainty about who will still be in the rotation.","Boston owns its second."],
];
