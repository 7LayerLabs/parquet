import { cache } from "react";
import backup from "./schedule.json";

type Club = { team: { abbreviation: string; shortDisplayName: string }; score?: { value: number } };
type Event = {
  id: string;
  date: string;
  competitions: {
    competitors: Club[];
    status: { type: { state: string; shortDetail: string } };
    venue: { fullName: string };
    broadcasts: { market: { type: string }; type: { shortName: string }; media: { shortName: string } }[];
    notes?: { headline: string }[];
  }[];
};

export type Game = ReturnType<typeof formatGame>;
function formatGame(event: Event) {
  const match = event.competitions[0];
  const [home, away] = match.competitors;
  const inBoston = home.team.abbreviation === "BOS";
  const [us, them] = inBoston ? [home, away] : [away, home];
  return {
    id: event.id,
    date: event.date,
    code: them.team.abbreviation,
    opponent: them.team.shortDisplayName,
    home: inBoston,
    venue: match.venue.fullName,
    broadcast: match.broadcasts?.find(b => b.type.shortName === "TV" && b.market.type === "National")?.media.shortName ?? "",
    cup: !!match.notes?.some(n => n.headline === "NBA Cup Championship"),
    status: match.status.type.state,
    info: match.status.type.state === "in" ? match.status.type.shortDetail : "",
    bos: us.score?.value ?? 0,
    opp: them.score?.value ?? 0,
  };
}

// A complete season stays available when the feed is unreachable.
export const getSeason = cache(async () => {
  try {
    const response = await fetch("https://site.api.espn.com/apis/site/v2/sports/basketball/nba/teams/bos/schedule?season=2027", {
      next: { revalidate: 600 }, signal: AbortSignal.timeout(4500),
    });
    if (!response.ok) throw new Error("Schedule unavailable");
    const data: { team: { recordSummary: string }; events: Event[] } = await response.json();
    if (data.events.length < 82 || !data.team.recordSummary) throw new Error("Incomplete schedule");
    return { games: data.events.map(formatGame), record: data.team.recordSummary, offline: false };
  } catch {
    return { ...backup, offline: true };
  }
});
