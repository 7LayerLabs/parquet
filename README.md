# Parquet

**[Pick up here on another computer — game highlights and Ferry’s Film Room](NEXT.md)**

The handoff includes setup, the first play to look for, the source videos and the remaining work.

Independent Boston Celtics coverage built with Next.js, React and TypeScript. The homepage rotates between The Tatum Effect and Four Fives for No. 55. Both features connect the story to shot and assist locations with a quarter, game clock and source for each play.

[![Four Fives for No. 55](public/celtics/four-fives-for-55.png)](public/celtics/four-fives-for-55.png)

## Run locally

Use Node 22.13 or newer and npm.

```sh
npm ci
npm run dev
```

Open [the homepage](http://localhost:3000/). The root serves the same site as `/celtics`. Explore the following sections under `/celtics/`.

| Section | What to try |
| --- | --- |
| `news`, `story/<slug>` | Read a feature, switch article theme, save a story or follow the sources |
| `games`, `schedule` | Pick a matchup, replay scoring runs, predict a score or grade a performance |
| `analytics`, `roster` | Step through a play, allocate minutes, compare lineups or follow a player’s game log |
| `rumors`, `war-room` | Trace a report to its source, model a trade or inspect pick rights and future payroll |
| `draft` | Scout a prospect, compare the 60 selections or save a mock |
| `history`, `culture` | Visit all 18 banners, browse 80 seasons, revisit a trade or plan a Garden visit |
| `morning`, `fans` | Check the five morning notes, try the rooting guide and join a debate |
| `ferry` | Ask a question about the archive, compare players or check an injury designation |

Ask Ferry matches questions against the local edition and archived stats. It works offline and uses no external model or API key. It can answer only the topics covered in that edition.

## Build and test

```sh
npm run lint
npm run typecheck
npm run build
npm start
```

In a second terminal, install the test browser once and run the smoke suite. It checks the reading list, search, schedule, stories, shot charts, projections, all 60 picks, roster and mobile layouts. Set `BASE_URL` to test a server on another port.

```sh
npx playwright install chromium
npm test
npm run test:features
```

For a single HTML file with embedded assets, run the following. Open `out/Parquet.html` directly from disk. This copy uses the saved schedule. External source links still need a connection.

```sh
npm run offline
npm test -- portable
npm run test:features -- portable
```

To host the app, use a Next.js runtime with the root of this repository as the project directory. Set `SITE_URL` to the public origin for social metadata if your host does not set `VERCEL_PROJECT_PRODUCTION_URL`.

## Fan data

Use a single Node host with a writable persistent directory for shared ballots, winner standings and optional city totals. Set `PARQUET_DATA_DIR` to a persistent path outside the public directory. The default is `.parquet/`. Each browser gets an anonymous HTTP-only cookie. The server stores a hashed seat identifier, choices and optional city in SQLite. Readers can delete those records in Fans. Ballots are informal and one per browser. Multiple replicas or ephemeral filesystems need a shared database for consistent results. On a read-only host or in the portable copy, ballots are local only. Saved stories, favorites, personal score predictions, player grades and front office decisions stay on the device.

## Updating coverage

[Scout and Ferry’s daily procedure](SCOUT.md) covers research, fact-checking, a test build, and a narrowly scoped push to GitHub. The schedule runs in T3 on the configured computer. Cloning the repository does not start an automation.

The site code lives in `src/app/celtics`.

- `stories.ts`, `baylor.ts` and `features.ts` contain the editorial pieces, cover choices, dates and source links. `edition.json` holds Ferry’s sourced notes. `daily.json` holds the standings, slate and availability.
- `schedule.ts` requests the ESPN 2026–27 schedule on the server with ten-minute revalidation. If it cannot retrieve a complete season, it uses `schedule.json` from the last verified edition. A star marks the saved record.
- `players.json` pairs Ferry’s December 6 rankings with ESPN totals from the last verified edition. Per-game stats exclude the Cup final. `roster.tsx` explains the two timelines and shooting efficiency.
- `picks.json` contains the December 11 mock and each player's December 4 position. The scouting notes in `draft-board.tsx` describe a projection. `payroll.tsx` compares hypothetical salary changes on Boston’s side only.
- The numbered game files feed `court.tsx`. Each play stores period, clock, x, y, receiver, points scored and shot value. A blank receiver identifies a shot attempt by the featured player.
- Stories, rankings, payroll, shot data and mock drafts are dated editorial snapshots. Update the numbers, dates and linked sources together. The site has no dependency on a private workspace or authentication service. Saved stories use local browser storage.

## Credits

Parquet is an independent fan project, unaffiliated with the NBA and Boston Celtics. Team marks, game data and player portraits come from ESPN. See the linked sources in each article and [the illustration notes](ARTWORK.md). The headline font is Anton, distributed with its [OFL license](public/celtics/OFL.txt). Inter Variable is distributed through Fontsource.
