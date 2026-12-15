# Parquet

Independent Boston Celtics coverage built with Next.js, React and TypeScript. The lead story pairs a game narrative with a shot chart. Each shot or assist is tied to a quarter, clock and play-by-play source.

## Run locally

Use Node 22.13 or newer and npm.

```sh
npm ci
npm run dev
```

Open [the homepage](http://localhost:3000/). The root serves the same site as `/celtics`. The other routes are `/celtics/news`, `/celtics/rumors`, `/celtics/draft`, `/celtics/roster`, `/celtics/analytics`, `/celtics/schedule` and `/celtics/story/<slug>`.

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
```

For a single HTML file with embedded assets, run the following. Open `out/Parquet.html` directly from disk. This copy uses the saved schedule. External source links still need a connection.

```sh
npm run offline
npm test -- portable
```

To host the app, use a Next.js runtime with the root of this repository as the project directory. Set `SITE_URL` to the public origin for social metadata if your host does not set `VERCEL_PROJECT_PRODUCTION_URL`.

## Updating coverage

The site code lives in `src/app/celtics`.

- `stories.ts` and `features.ts` contain the editorial pieces, cover choices, dates and source links. `notebook.tsx` holds Ferry’s morning brief and trade updates.
- `schedule.ts` requests the ESPN 2026–27 schedule on the server with ten-minute revalidation. If it cannot retrieve a complete season, it uses `schedule.json` from December 15, 2026. A star marks the saved record.
- `players.json` pairs Ferry’s December 6 rankings with ESPN totals through December 14. Per-game stats exclude the Cup final. `roster.tsx` explains the two timelines and shooting efficiency.
- `picks.json` contains the December 11 mock and each player's December 4 position. The scouting notes in `draft-board.tsx` describe a projection. `payroll.tsx` compares hypothetical salary changes on Boston’s side only.
- The numbered game files feed `court.tsx`. Each play stores period, clock, x, y, receiver, points scored and shot value. A blank receiver identifies a shot attempt by the featured player.
- Stories, rankings, payroll, shot data and mock drafts are dated editorial snapshots. Update the numbers, dates and linked sources together. The site has no dependency on a private workspace or authentication service. Saved stories use local browser storage.

## Credits

Parquet is an independent fan project, unaffiliated with the NBA and Boston Celtics. Team marks, game data and player portraits come from ESPN. See the linked sources in each article and [the illustration notes](ARTWORK.md). The headline font is Anton, distributed with its [OFL license](public/celtics/OFL.txt). Inter Variable is distributed through Fontsource.
