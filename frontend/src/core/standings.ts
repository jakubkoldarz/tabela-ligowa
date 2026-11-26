import * as M from "./maybe.ts";
import type { Match, Team } from "./types.ts";

export type Standing = {
  readonly teamId: string;
  readonly teamName: string;
  readonly played: number;
  readonly wins: number;
  readonly draws: number;
  readonly losses: number;
  readonly goalsFor: number;
  readonly goalsAgainst: number;
  readonly points: number;
};

type TeamResult = {
  readonly teamId: string;
  readonly goalsFor: number;
  readonly goalsAgainst: number;
};

type Outcome = "win" | "draw" | "loss";

type Rows = Readonly<Record<string, Standing>>;

type Comparator = (first: Standing, second: Standing) => number;

const pointsFor: Readonly<Record<Outcome, number>> = { win: 3, draw: 1, loss: 0 };

const emptyStanding = (team: Team): Standing => ({
  teamId: team.id,
  teamName: team.name,
  played: 0,
  wins: 0,
  draws: 0,
  losses: 0,
  goalsFor: 0,
  goalsAgainst: 0,
  points: 0,
});

const toResults = (match: Match): readonly TeamResult[] => [
  { teamId: match.homeTeamId, goalsFor: match.homeGoals, goalsAgainst: match.awayGoals },
  { teamId: match.awayTeamId, goalsFor: match.awayGoals, goalsAgainst: match.homeGoals },
];

const outcomeOf = (result: TeamResult): Outcome =>
  result.goalsFor > result.goalsAgainst
    ? "win"
    : result.goalsFor < result.goalsAgainst
      ? "loss"
      : "draw";

const countIf = (condition: boolean): number => (condition ? 1 : 0);

const addResult = (standing: Standing, result: TeamResult): Standing => {
  const outcome = outcomeOf(result);
  return {
    ...standing,
    played: standing.played + 1,
    wins: standing.wins + countIf(outcome === "win"),
    draws: standing.draws + countIf(outcome === "draw"),
    losses: standing.losses + countIf(outcome === "loss"),
    goalsFor: standing.goalsFor + result.goalsFor,
    goalsAgainst: standing.goalsAgainst + result.goalsAgainst,
    points: standing.points + pointsFor[outcome],
  };
};

const applyResult = (rows: Rows, result: TeamResult): Rows =>
  M.fold(
    M.fromNullable(rows[result.teamId]),
    () => rows,
    (standing) => ({ ...rows, [result.teamId]: addResult(standing, result) }),
  );

export const goalDifference = (standing: Standing): number =>
  standing.goalsFor - standing.goalsAgainst;

const descending =
  (value: (standing: Standing) => number): Comparator =>
  (first, second) =>
    value(second) - value(first);

const tieBreakers: readonly Comparator[] = [
  descending((standing) => standing.points),
  descending(goalDifference),
  descending((standing) => standing.goalsFor),
  (first, second) => first.teamName.localeCompare(second.teamName, "pl"),
];

const compareStandings: Comparator = (first, second) =>
  tieBreakers.reduce((result, compare) => (result !== 0 ? result : compare(first, second)), 0);

export const computeStandings = (
  teams: readonly Team[],
  matches: readonly Match[],
): readonly Standing[] => {
  const initial: Rows = Object.fromEntries(teams.map((team) => [team.id, emptyStanding(team)]));
  const rows = matches.flatMap(toResults).reduce(applyResult, initial);
  return Object.values(rows).toSorted(compareStandings);
};
