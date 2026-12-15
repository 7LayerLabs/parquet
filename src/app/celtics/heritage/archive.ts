import seasons from "./seasons.json";

export { seasons };
export type Season = typeof seasons[number];
export const championships = seasons.filter(s => s.rounds.some(r => r.stage === "NBA Finals" && r.w === 4));
export const seasonName = (year:number) => (year-1)+"–"+String(year).slice(-2);
export const record = (rounds:Season["rounds"]) => rounds.reduce(
  (a,b) => ({w:a.w+b.w,l:a.l+b.l}), {w:0,l:0}
);
export const seriesName = (team:string,year:number) => {
  if(team==="Lakers" && year===1959) return "Minneapolis Lakers";
  if(team==="Hawks" && year<1969) return "St. Louis Hawks";
  if(team==="Warriors" && year<1963) return "Philadelphia Warriors";
  if(team==="Warriors" && year===1964) return "San Francisco Warriors";
  if(team==="Royals") return "Cincinnati Royals";
  if(team==="Nationals") return "Syracuse Nationals";
  return team;
};
export const championsUrl="https://www.nba.com/news/boston-celtics-nba-championships";
export const seasonUrl="https://hoopsnightly.com/teams/celtics/history";
export const seriesUrl="https://en.wikipedia.org/wiki/List_of_Boston_Celtics_seasons";
const moments="https://www.nba.com/news/history-nba-top-moments-1960s";

type Feature = {title:string; text:string; coach:string; link?:string};
const red="Red Auerbach";
export const focus:Record<number,Feature> = {
  1957:{title:"The first one took two overtimes",coach:red,text:"Bob Cousy was league MVP. Tom Heinsohn was Rookie of the Year. Bill Russell was a rookie, too. Even with all that talent, Boston needed two extra periods in Game 7 to squeeze past St. Louis, 125–123."},
  1959:{title:"One win away from going home",coach:red,text:"Syracuse took Boston all the way to Game 7. Then came four straight wins against the Lakers, still in Minneapolis. Count the banners from here to 1966. There isn’t a gap."},
  1960:{title:"The new problem in Philadelphia",coach:red,text:"Wilt Chamberlain won MVP in his first season. Boston had to get through him just to reach the Finals. Then the Hawks took the Celtics to another Game 7, three years after their first one."},
  1961:{title:"A shorter spring",coach:red,text:"It took Boston seven games to settle the Finals a year earlier. This time Russell won league MVP and the Celtics needed just ten games for the entire postseason. Syracuse and St. Louis each managed a single win."},
  1962:{title:"Forty boards in Game 7",coach:red,text:"The Lakers took Boston to overtime in the deciding game. Russell grabbed 40 rebounds and scored 30 points in a three-point win. Now look at the previous round. Boston had already survived seven against Wilt.",link:"https://www.nba.com/news/most-rebounds-in-an-nba-finals-game-7"},
  1963:{title:"Two generations in one rotation",coach:red,text:"Bob Cousy and rookie John Havlicek shared this one. Oscar Robertson’s Royals made Boston play seven in the East. The Celtics closed the next series in six against Jerry West and Elgin Baylor."},
  1964:{title:"Wilt moved west",coach:red,text:"The Warriors had moved from Philadelphia to San Francisco. Suddenly the matchup that had stretched Boston to seven games in the East two years earlier was a Finals matchup. This time the Celtics needed five."},
  1965:{title:"Five seconds on the clock",coach:red,text:"Up one against the Sixers, Boston had to defend an inbound pass to save its season. Havlicek got a hand on it. Sam Jones gathered the loose ball. After that close call the Lakers took just one game.",link:"https://www.nba.com/news/history-top-moments-havlicek-steals-the-ball"},
  1966:{title:"Eight straight, by two",coach:red,text:"Finishing behind Philadelphia cost Boston a first-round bye. After surviving Cincinnati and beating the Sixers, the Celtics nearly gave up a 3–1 lead to Los Angeles. Russell’s 25 points and 32 rebounds helped save Game 7, 95–93."},
  1968:{title:"The comeback before the Finals",coach:"Bill Russell",text:"The defending champion Sixers had Boston down 3–1. Russell, now also the coach, helped engineer the league’s first comeback from that hole in a seven-game series. Boston beat Los Angeles in six to take the title back.",link:"https://www.nba.com/news/history-this-date-in-nba-april"},
  1969:{title:"One last bounce",coach:"Bill Russell",text:"Fourth in the East. Down 0–2 in the Finals, then 2–3. In Game 7 in Los Angeles, Don Nelson’s jumper hit the rim, rose into the air and dropped through. Russell’s last game ended with his eleventh ring.",link:moments},
  1974:{title:"Cowens took it on the road",coach:"Tom Heinsohn",text:"A 68-win season had ended against the Knicks the year before. This time Boston beat New York in five. In Milwaukee for Game 7 of the Finals, Dave Cowens delivered 28 points and 14 rebounds. Havlicek took Finals MVP."},
  1976:{title:"An extra quarter and then some",coach:"Tom Heinsohn",text:"Three overtimes in Game 5 against Phoenix meant 15 extra minutes of basketball. Boston still had to fly west and win again. Jo Jo White, who averaged more than 46 minutes a game in the series, took home Finals MVP."},
  1981:{title:"Cornbread broke the tie",coach:"Bill Fitch",text:"At two games apiece against Houston, Cedric Maxwell made ten of his 13 shots and collected 15 rebounds in Game 5. Larry Bird closed it with 27 in Game 6. Maxwell was the one who left with Finals MVP."},
  1984:{title:"Bird and Magic, one more night",coach:"K.C. Jones",text:"It took a seventh game for Boston to get past New York, then another to beat Los Angeles. Bird averaged 14 rebounds a night in the Finals. Watch where he goes after the shot leaves a teammate’s hand."},
  1986:{title:"One loss before the Finals",coach:"K.C. Jones",text:"Chicago couldn’t take a game. Neither could Milwaukee. Atlanta took one. Against Houston, Bird averaged more than eight assists in the Finals. Imagine trying to help on him while McHale and Parish waited inside."},
  2008:{title:"The long way back",coach:"Doc Rivers",text:"Boston won 24 games in 2006–07. One year later the Celtics played 26 games in the postseason alone. They needed every one of those two opening Game 7s before Pierce, Garnett and Allen could chase down the Lakers."},
  2024:{title:"One win for every year of waiting",coach:"Joe Mazzulla",text:"Sixteen years after the last parade, Boston won 16 playoff games and dropped just three. The two wings Brooklyn’s picks helped bring here did the closing. Tatum had 31 points and 11 assists in Game 5. Brown took Finals MVP.",link:"https://www.nba.com/news/celtics-mavericks-game-5-championship-2024-nba-finals"},
};

export const rivals = [
  {team:"Lakers",code:"lal",title:"Start with Minneapolis",body:"Their first meeting came before the Lakers moved to Los Angeles. Boston took the first eight Finals meetings, all the way through 1984. The next year the Lakers finally won one, in Boston."},
  {team:"76ers",code:"phi",title:"Before Philly, there was Syracuse",body:"The Nationals became the Sixers in 1963. Count that rivalry and you go back to Cousy. The Philadelphia Warriors were a different franchise, so those early battles with Wilt sit outside this tally."},
  {team:"Knicks",code:"ny",title:"The year 68 wasn’t enough",body:"New York knocked out the winningest regular-season team Boston ever had. Watch how the matchup flipped in 1974, when Boston got through the Knicks on the way to beating Milwaukee."},
  {team:"Heat",code:"mia",title:"Three trips to the edge",body:"The teams played three East finals in four years from 2020 through 2023. The last two of those went seven. Both times the visiting team took Game 7."},
  {team:"Bucks",code:"mil",title:"Two very different Game 7s",body:"In 1974 it was a title on the road against Kareem. In 2022 Boston had to get through Giannis just to reach the East finals. Both series went the distance."},
  {team:"Cavaliers",code:"cle",title:"Look at the years on either side of 2010",body:"Boston got through Cleveland twice in three springs on the way to the Finals. From 2015 to 2018 the Cavaliers ended three Celtics seasons, including a Game 7 in Boston."},
];

export const tradeRoot="https://www.boston.com/sports/boston-celtics/2023/07/21/celtics-nets-trade-2013-kevin-garnett-paul-pierce/";
const draft="https://www.nba.com/news/boston-celtics-trade-no-1-overall-pick-philadelphia-76ers-2017-draft";
const brown="https://www.nba.com/celtics/news/press-release-20260706-celtics-acquire-nine-time-nba-all-star-paul-george-and-future-draft-picks";
export const branches=[
  {asset:"2014 first", name:"James Young", steps:[
    ["2014","Pick 17","Boston used the first of the Brooklyn picks on the Kentucky wing. Keep that number in mind when looking at what the next two selections became.",tradeRoot],
    ["The lesson","Three picks, three outcomes","The first return came in the middle of the round. It took Brooklyn sliding down the standings for the next two to produce a pair of top-three picks.",tradeRoot],
  ]},
  {asset:"2016 first",name:"Jaylen Brown",steps:[
    ["2016","Pick 3","Brown came from California. The first of two straight top-three picks gave Boston a wing it could develop while still trying to win.",tradeRoot],
    ["2024","Finals MVP","Eight years later Brown collected the trophy after Boston finished off Dallas in five games.","https://www.nba.com/news/celtics-mavericks-game-5-championship-2024-nba-finals"],
    ["2026","The next branch","Philadelphia acquired Brown. Boston got Paul George and draft assets. The 2013 deal still reaches into drafts in the next decade.",brown],
  ]},
  {asset:"2017 swap",name:"Jayson Tatum",steps:[
    ["2017","Pick 1 becomes pick 3","The swap with Brooklyn put Boston at the top. Philadelphia moved up two spots and sent back an extra future first.",draft],
    ["2017","Tatum at No. 3","The Sixers took Markelle Fultz. Boston picked Tatum after the Lakers took Lonzo Ball. Boston’s wing pairing was in place.",tradeRoot],
    ["2019","A second player","The extra pick ultimately landed at 14. Boston took Romeo Langford, whose name shows up in the next deal.","https://www.boston.com/sports/boston-celtics/2019/06/21/celtics-2019-nba-draft-picks/"],
    ["2022","Derrick White","Langford joined Josh Richardson and draft assets in the package for White. One Brooklyn swap helped put two starters on the 2024 title team.","https://www.nba.com/news/celtics-spurs-trade-richardson-langford-white"],
  ]},
  {asset:"2018 first",name:"Kyrie Irving",steps:[
    ["2017","A year before the draft","Boston traded the final Brooklyn first as part of the package that brought Irving from Cleveland. Isaiah Thomas and Jae Crowder went the other way.",tradeRoot],
    ["2018","Cleveland used pick 8","The Cavaliers took Collin Sexton. Trace this one forward to 2024 and it’s Irving, in a Dallas jersey, standing between Boston and its 18th title.","https://www.sportingnews.com/in/nba/news/nets-2024-nba-finals-brown-tatum-irving-trades/881d282486af368b6c9c2bf2"],
  ]},
];

export const forks = [
  {year:2018,title:"What if Hayward had stayed healthy?",fact:"Gordon Hayward’s season ended on opening night. The Celtics still got to Game 7 of the East finals.",url:"https://www.nba.com/news/boston-celtics-forward-gordon-hayward-rules-out-return-2017-18",
    paths:[["Start all three wings","Let Hayward initiate, send Brown into the corners and have Tatum attack a rotating defense. Cleveland would have had another decision to make. How many of those spring possessions would the rookie have gotten to run himself?"],
    ["Stagger their minutes","Give Hayward the first rest and bring him back to run the second group. You keep more creation on the floor, but the trio gets less time together before the possessions that decide Game 7."]]},
  {year:2017,title:"What if Boston had kept No. 1?",fact:"The Celtics traded down to No. 3, drafted Tatum and picked up another first. That additional asset became Romeo Langford.",url:draft,
    paths:[["Take Tatum first","The pairing with Brown survives, but that extra first disappears. A few years later Boston needs a different piece to send San Antonio if it still wants Derrick White."],
    ["Take Fultz instead","Put a young guard on the timeline with Brown. Now the question heading into 2017–18 is whether Boston still cashes in the remaining Brooklyn first for Irving or puts it toward another wing."]]},
  {year:2023,title:"What if the comeback went one game further?",fact:"Boston fell behind Miami 3–0, forced a seventh game and lost at home. Denver was waiting in the Finals.",url:"https://www.nba.com/news/history-season-recaps-index",
    paths:[["Play two bigs","Start Horford and Robert Williams together and keep a second defender near the rim. If Jokić draws one high, the other can help. Where do you find open driving lanes at the other end?"],
    ["Go small","Add a perimeter shooter and make Denver defend five players outside. Now the cost of each miss goes up. Who keeps Gordon away from the offensive glass?"]]},
];
