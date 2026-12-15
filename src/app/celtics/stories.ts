import { davis, tatum } from "./features";

export const categories = ["News", "Rumors", "Draft", "Analytics"] as const;
export type Topic = typeof categories[number];
export type Story = {
  slug: string;
  title: string;
  category: Topic;
  art: string;
  date: string;
  intro: string;
  label?: string;
  sections: [string, string][];
  sources: [string, string][];
};

const recap: [string, string] = ["Boston Celtics · Wizards recap", "https://www.nba.com/celtics/news/game-recap-keys-20261214-wasbos"];
const cup: [string, string] = ["Boston Celtics · Cup final", "https://www.nba.com/celtics/news/game-recap-keys-20261211-sasbos"];
const nets: [string, string] = ["Boston Celtics · Nets recap", "https://www.nba.com/celtics/news/game-recap-keys-20261213-bosbkn"];
const trade: [string, string] = ["Boston Celtics · Trade terms", "https://www.nba.com/celtics/news/press-release-20260706-celtics-acquire-nine-time-nba-all-star-paul-george-and-future-draft-picks"];

export const stories: Story[] = [
  {
    slug: "the-tatum-effect", title: "The Tatum Effect", category: "Analytics", art: "tatum", date: "Dec 15, 2026",
    intro: "Jayson Tatum missed every three in the Cup final. Two nights later, he hit five in a quarter. How did he take over both games?",
    sections: tatum,
    sources: [cup, ["ESPN · Cup final play-by-play","https://www.espn.com/nba/playbyplay/_/gameId/401909456"], ["ESPN · Brooklyn play-by-play","https://www.espn.com/nba/playbyplay/_/gameId/401910098"], ["NBA · Official final box score", "https://statsdmz.nba.com/pdfs/20261211/20261211_SASBOS.pdf"], nets],
  },
  {
    slug: "anthony-davis", title: "How real is the Anthony Davis talk in Boston?", category: "Rumors", art: "davis", date: "Dec 15, 2026", label: "Reported interest",
    intro: "One report puts Boston among five teams interested in Davis. Here’s what changed and which part of the price I’d refuse to pay.",
    sections: davis,
    sources: [["Yahoo Sports · Robbins and Aldridge report","https://sports.yahoo.com/nba/articles/celtics-emerge-anthony-davis-sweepstakes-190014152.html"], ["John Karalis · Sports Illustrated", "https://www.si.com/nba/celtics/onsi/celtics-trade-for-anthony-davis-one-nba-insider-would-be-a-little-surprised-01m9h4eweqgt"], recap, cup],
  },
  {
    slug: "white-wizards", title: "Derrick White set the tone. Then everyone got a touch.", category: "News", art: "white", date: "Dec 14, 2026",
    intro: "Boston beat Washington 134–103 without Tatum. The best reason to rewatch the first quarter is what happened after White got hot.",
    sections: [
      ["A lead before the first break", "With Tatum resting, White hung 15 on the Wizards in the opening quarter. Jordan Walsh scored Boston’s first five. Luka Garza beat the horn. By the time the second unit took over, the Celtics already had 40 and an 18-point cushion.\n\nStart the replay at 10:32. Queta sets up White for a three. Just over a minute later, White returns the favor to the frontcourt by finding Walsh on the perimeter. Then Queta and White each find George for a three, 31 seconds apart. Four different scorers, three different passers, and the Wizards already have to decide where to send help."],
      ["The ball kept moving", "White finished with nine assists, and seven teammates had at least three apiece. Boston’s 43 assists were its most since February 1990. A hot shooting night helps that number, of course. What I like is how many different people got to make the last pass.\n\nThere’s a useful way to check that total. Boston made 49 field goals. Only six of them came without an assist. White’s nine setups produced 24 points, including the Garza floater with two tenths left in the opening quarter. The shot chart shows every one of them."],
      ["The rematch test", "If Washington gets the ball out of White’s hands early on Wednesday, keep an eye on the guy who catches it at the foul line. Can he find a cutter or the open corner before the defense scrambles back? That’s the pass that travels to tougher games.\n\nI’d start with Queta. If the weak-side defender gets to his roll early, look for the pass out to George. If the defender stays home, a finish in traffic is a better bet than asking White to dribble back out and start again with six on the clock."],
    ], sources: [recap, ["ESPN · Wizards play-by-play","https://www.espn.com/nba/playbyplay/_/gameId/401910107"], ["NBA · Game summary", "https://www.nba.com/game/0022600358"]],
  },
  {
    slug: "mckenney", title: "2027 draft watch: Could Trey McKenney fit in Boston?", category: "Draft", art: "draft", date: "Dec 14, 2026", label: "Mock draft",
    intro: "A November mock sends Michigan’s combo guard to Boston at No. 28. Here are two things to watch before falling in love with the jumper.",
    sections: [
      ["The idea", "In Sports Illustrated’s early mock, Trey McKenney lands with the Celtics late in the first round. It’s a useful exercise in fit. The draft order is still months away, and no team has made a promise here.\n\nFerry’s December 11 version puts him at 50 to Atlanta. That’s 22 spots between two forecasts, and a good reason to leave the pick number out of your first viewing. Decide what job you’d trust him with before deciding where you’d take him."],
      ["How fast is the decision?", "The easy sell is a guard who’ll let it fly. The harder skill is knowing when to turn down the shot. Watch McKenney catch on the wing against a defender sprinting out at him. Can he take one dribble and find the big underneath before the help arrives? That’s a possession Boston can give him next to Tatum.\n\nKeep a separate tally for passes he makes on the move. A stationary swing pass to a teammate at the top is useful. Getting the ball past a rotating big to the opposite corner off the bounce is the play that forces a coach to change coverage."],
      ["Can he finish a stop?", "A bench guard who goes back for the rebound gives the bigs permission to challenge shots. Track who finds a body when Michigan forces a miss. I’d be more interested in three good box-outs against a bigger wing than an uncontested rebound that drops right into his hands.\n\nThere’s a local benchmark for that job. Scheierman stayed involved in a low-scoring Cup final by chasing five offensive rebounds. McKenney doesn’t have to rebound exactly like him. He does need a second way to help if he misses his first three jumpers."],
    ], sources: [["Sports Illustrated · 2027 first-round projections", "https://www.si.com/nba/draft/newsfeed/nba-mock-draft-projecting-the-2027-nba-draft-s-first-round-after-college-debuts"]],
  },
  {
    slug: "baylor", title: "Baylor Scheierman keeps stealing extra possessions", category: "Analytics", art: "rim", date: "Dec 14, 2026",
    intro: "In the Cup final, Scheierman matched the entire Spurs team on the offensive glass. Against Washington, he had six by halftime.",
    sections: [
      ["A second shot at a bad trip", "When a team shoots 34.7 percent and wins a trophy, check the misses. Boston grabbed 17 offensive rebounds in the final. San Antonio had five. Scheierman alone had five in 28 minutes off the bench.\n\nA missed three can lead to a better three. The first shot goes up against a set defense. If Scheierman gets the rebound while two opponents are already heading up the floor, the next pass can find a shooter with nobody left to close out."],
      ["What to look for", "On a three from the wing, follow the Celtic in the opposite corner. His defender has to turn and find him as the shot goes up. A well-timed cut behind that defender can buy another shot. Leave too early, though, and the other team gets a head start the other way.\n\nThere’s a cost to that gamble. Pause the replay as the shot leaves the hand and count the Celtics above the ball. If two teammates have already turned to get back, Scheierman can attack. If the point guard has driven to the rim and both wings follow, the rebound has to be won."],
      ["The best part of Monday", "The 25 points against the Wizards will get replayed. Those six first-half offensive boards are the argument for keeping Scheierman on the floor when the jumper goes cold.\n\nThe two games pose different questions. Can he play in a defensive struggle where each extra shot is precious? Can he carry a bigger role on a night without Tatum? That he helped in both is a better case for regular minutes than a single scoring high."],
    ], sources: [cup, recap],
  },
  {
    slug: "home-stand", title: "Circle Christmas. The Garden gets seven straight.", category: "News", art: "garden", date: "Dec 13, 2026",
    intro: "After the Cup run and a stop in Brooklyn, the Celtics get two weeks at home. Three matchups worth saving on your calendar.",
    sections: [
      ["Detroit, Dec 20", "Boston beat the Pistons 117–103 in the Cup quarterfinal. The rematch should give us a clue about which adjustments stuck. Look at the first few times Detroit puts Boston’s center in a pick-and-roll.\n\nA team gets to choose the opponent it screens. If Detroit keeps bringing the same Celtic into that action, log the result twice. Once for the initial drive, and once for the shot Boston gives up after it sends help. The second one is usually why the first one happened."],
      ["Miami, Dec 25", "A 2:30 tip at the Garden is just about perfect for a holiday living room full of people with strong opinions. My question for the second half is which wing Joe Mazzulla trusts to grind through screens when everybody knows where the ball is going.\n\nKeep an eye on the first Celtic to come off the bench after halftime. A longer wing signals a different priority than a second ball handler. That substitution often tells you more about the matchup than the starting lineup does."],
      ["Cleveland, Dec 28", "The last game of the stand comes with two full days off. If you want a peek at the rotations Boston might lean on in the spring, watch who comes back in with six minutes left in a close one.\n\nOne caveat with any December rotation is the schedule. Boston heads to Chicago on December 30, then Utah and Portland on consecutive nights. A short shift for a veteran may tell us just as much about that trip as it does about his place in the pecking order."],
    ], sources: [["NBA · Boston schedule", "https://www.nba.com/team/1610612738/schedule"]],
  },
  {
    slug: "george-cup", title: "When the Spurs got close, Paul George took the last word", category: "News", art: "george", date: "Dec 11, 2026",
    intro: "A three-point game with eight minutes left turned into Boston’s first NBA Cup. George scored 15 in the fourth.",
    sections: [
      ["One possession away", "Victor Wembanyama made it 73–70. George’s three on the very next trip doubled the cushion, and another followed two minutes later. Then came the dunk off Tatum’s pass. There went San Antonio’s chance to turn the final into a coin flip.\n\nWatch the variety in those baskets. White sets up the first three at 7:30. George gets the next one without an assist at 5:26. Tatum then sets him up twice in 35 seconds. One scorer, three ways to get him the ball and no need to call the same play four trips in a row."],
      ["A different way to close", "George scored 13 of Boston’s last 21. I’d take the dunk over either three on the highlight reel. When the second scorer can finish a play by cutting behind the defense, the Celtics can keep the ball in Tatum’s hands without asking him to shoot over two guys.\n\nThe counterargument is the shooting. A hard jumper that falls in December doesn’t guarantee a good playoff possession. I’d put more stock in the two sequences that started with Tatum rebounds. The first turned into a dunk in ten seconds. The next took almost twice as long and ended with a three. The Celtics could change pace without changing who got the shot."],
    ], sources: [cup],
  },
  {
    slug: "brown-picks", title: "What Boston really has in the 2028 draft", category: "Draft", art: "stevens", date: "Dec 10, 2026",
    intro: "The Clippers’ pick can turn into a swap. Here’s how to tell an extra selection from a better spot in line.",
    sections: [
      ["Start with the Clippers", "If their 2028 first lands at 17 or later, Boston gets the pick outright. If it falls in the first 16, the deal changes. Boston starts with the less favorable of its own pick and San Antonio’s. The Celtics can trade that slot for the Clippers’ spot.\n\nThe difference between Nos. 16 and 17 is worth thinking through. With Boston holding 25 and Philadelphia outside the top eight, No. 16 would leave Boston with one pick in this part of the deal. At 17 it would have two. The Clippers finishing one spot better could leave Boston with more total draft capital."],
      ["Where Philly comes in", "If Philadelphia lands in the top eight, its own pick joins the swap as an option. Boston can take the better of the two available spots. Imagine Boston holding No. 25, the Clippers at 12 and Philly at 5. In that case Boston can jump to fifth, giving up No. 25.\n\nMove Philly down to ninth and keep everything else the same. Philadelphia drops out of the equation. Boston can still get to 12, but the chance at the top five is gone. Those are two separate cutoff points to watch in the spring."],
      ["The simpler prize", "The 2031 Philadelphia first is unprotected. That’s the one I’d be most reluctant to move. Five years is a long time to bet on another team staying good.\n\nThere are also two second-rounders in the deal. In 2028 Boston gets the best slot among Golden State, Milwaukee and Oklahoma City. In 2030 it gets the best among Phoenix, Portland and Washington. You only need one of those teams to have a rough season for the pick to get interesting."],
    ], sources: [trade],
  },
  {
    slug: "cenac", title: "Chris Cenac Jr. and the case for patience at No. 27", category: "Draft", art: "rim", date: "Nov 30, 2026",
    intro: "A rookie big can block a shot and still lose the possession. Here’s what to look for in Boston’s first-rounder.",
    sections: [
      ["Start with the feet", "At 6-foot-11, the former Houston big has the reach to bother shots. He averaged 2.8 blocks in Summer League. I want to see what happens when the guard keeps the dribble alive and draws him above the foul line.\n\nThe most tempting clip from Cenac’s summer might be the three he hit at the buzzer to force overtime in his debut. A stretch big changes the math for everyone. But that single make tells us far less about a steady role than five possessions in a row where he gets to the right spot on defense."],
      ["The second effort", "Can Cenac show just enough to slow the guard, then turn and get back to the rolling big? If he can do that without reaching, the corner defender can stay home. Boston has enough experienced bigs to give him time to figure it out.\n\nBoston’s other rookie, Dillon Mitchell, gives us a useful contrast. A wing can recover from a late step if a big is waiting behind him. Cenac is often the last line himself. For his next few appearances, count the possessions where he makes the opposing guard give up the ball and still ends up between his own man and the rim."],
    ], sources: [["Boston Celtics · Frontcourt breakdown", "https://www.nba.com/celtics/news/sidebar-20270925-2026-27-roster-breakdown-the-frontcourt"]],
  },
  {
    slug: "brown-rumor", title: "From Giannis buzz to a Philly deal. Revisiting the Brown rumors.", category: "Rumors", art: "stevens", date: "Jul 7, 2026", label: "Resolved",
    intro: "The summer’s biggest Celtics rumor got the player right and the destination wrong. There’s a useful lesson for deadline season.",
    sections: [
      ["What came out in June", "Axios Boston covered reports that Jaylen Brown had been included in a proposal for Giannis Antetokounmpo. The Bucks went with Miami. At that point the reporting gave fans a reason to believe Boston was listening. It couldn’t tell us what the next phone call would bring.\n\nThat matters because a team can be willing to give up a star for one specific player without putting him on the market at every price. Once Milwaukee chose a different deal, the original story could be true and still be of very little use in predicting Boston’s next move."],
      ["What actually happened", "On July 6 the Celtics announced Brown was going to Philadelphia for Paul George and four future picks. That’s why I keep two questions separate during trade season. Is Boston willing to move a player? And has anyone on the other end said yes?\n\nRead the fine print of the return, too. A headline about four picks can sound like four new players. The 2028 first has a path where Boston trades one draft position for another. That changes what Stevens can offer when the next star becomes available."],
    ], sources: [["Axios Boston · June 23 report", "https://www.axios.com/local/boston/2026/06/23/celtics-jaylen-brown-trade-tension-whats-next"], trade],
  },
];

export const covers = [
  {story: stories[0], lines: ["The Tatum", "Effect"]},
  {story: stories[1], lines: ["Davis to", "Boston?"]},
  {story: stories[6], lines: ["Closing", "Time"]},
];

export const storyUrl = (story: Story) => "/celtics/story/" + story.slug;
