# Next up for Parquet · Watch the play

**Planning only, December 15, 2026.** The last site release was [`feb7a2a`](https://github.com/7LayerLabs/parquet/commit/feb7a2a519f621df5fc8487483de20de74231401). The homepage rotates between Baylor Scheierman and Jayson Tatum. Both features have interactive shot and assist charts. Game Center replays scoring runs as a chart. The Baylor story links to NBA highlights in its sources. Inline video, clip matching and automated footage research are still to build.

## Resume on another computer

Open the standalone **7LayerLabs/parquet** repository on `main`. For a fresh checkout, use Node 22.13 or newer and npm.

```sh
git clone https://github.com/7LayerLabs/parquet.git
cd parquet
npm ci
npm run dev
```

For an existing clean checkout, use `git switch main` and `git pull --ff-only origin main` in place of cloning. Open [Four Fives for No. 55](http://localhost:3000/celtics/story/four-fives-for-55) and [The Tatum Effect](http://localhost:3000/celtics/story/the-tatum-effect). Use the port printed by Next.js if it differs.

**Suggested prompt for the next session**

> Read NEXT.md and SCOUT.md. Start with the Baylor pilot. Verify the footage before labeling a clip, preserve both covers and the reading layout, and test the fallback on mobile and offline. Show me the result before expanding to other stories or changing the daily task.

## First build · Four Fives for No. 55

Start with Boston’s December 14 game against Washington. In the opening chapter, Scheierman rebounds Luka Garza’s miss with **33.7 seconds left in the first**. He gives up the ball, then grabs Derrick White’s miss at **29.4**. The Celtics score nothing on the possession. That’s why a scoring reel might skip the best teaching moment in the story.

1. Check the [play-by-play](https://www.espn.com/nba/playbyplay/_/gameId/401910107), [Baylor highlight reel](https://www.nba.com/watch/video/highlights-from-baylor-scheierman-25-point-game), [NBA bench feature](https://www.nba.com/watch/video/baylor-scheierman-puts-up-25-points-off-the-bench-for-celtics) and [full-game highlights](https://www.youtube.com/watch?v=vpUzueuy4Go). **The exact sequence, video offsets and embed availability remain unverified.** Game clocks and video timestamps are different.
2. If the footage shows both rebounds, put **Watch the sequence** directly after the passage. Cue the video before the first miss. Give readers one thing to follow. *Watch Baylor after the first rebound. As White gathers to shoot, where is No. 55 already going?*
3. If the sequence is missing, keep the written breakdown and offer **Watch Baylor’s game highlights** with an accurate source label. For the first chart-linked clip, look for his assist to White at **Q1 4:36**. Verify that play independently before linking it.
4. Use the official player when the publisher allows embedding. Load it on a click, keep the reader’s place, and leave an **Open original** link visible. Handle a blocked or removed video with the written explanation and play-by-play. Keep the portable edition usable with the network disconnected. Never rehost broadcast footage.

## Where to work

All site paths below are relative to [`src/app/celtics/`](src/app/celtics/).

| File | Next change |
| --- | --- |
| `baylor.ts`, `stories.ts`, `story/[slug]/page.tsx` | Give the passage a stable identifier and render an optional clip beside it. Keep the current article art and chapter navigation. |
| `court.tsx`, `baylor-plays.json` | Show a video action only when the selected shot or assist has a verified match. The opening rebounds belong in the prose because this chart tracks shots and assists. |
| `courtside/index.tsx`, `courtside/profile.tsx` | Later, reuse verified clips in Game Center and player profiles. |

Keep one record per verified clip. Store the story and passage, game and player IDs, period, game clock, event type, source URL, verified video start and end in seconds, caption and review date. Distinguish an exact play from a general reel. Keep the video lookup independent of the chart’s filtered row number.

## After the pilot

- **Ferry’s Film Room** — Pair a short clip with a basketball question. For Tatum, ask the reader to follow the corner defender when a second defender steps up.
- **Interactive shot charts** — Let readers select a made shot or assist and replay it from the chart without losing their selection.
- **Player highlight libraries** — Group verified plays by player, opponent and game date. Link each back to the story that explains it.
- **Scout and Ferry** — Scout gathers official candidates after games. Ferry checks the player, opponent, clock, footage and caption before publishing. Skip any match that cannot be verified.

The existing **7 AM Eastern** T3 task runs on the original computer. Cloning alone does not transfer it. Avoid starting a duplicate publisher. The current [daily procedure](SCOUT.md) limits pushes to five data files. Before automating clips, coordinate the validation in [`scripts/scout.mjs`](scripts/scout.mjs), the release file list, tests and scheduled prompt. Leave the existing task unchanged during the pilot.

## How to know the pilot works

Check both stories on desktop and mobile. Confirm the correct play starts on demand, keyboard users can reach and leave the player, and a missing video never hides the prose or chart. Add cases to [the feature tests](tests/features.cjs) for a verified play, a general reel and an unavailable clip. Use fixtures for automated checks and manually verify the actual footage. Follow the [build and test instructions](README.md#build-and-test) for production and portable versions.
