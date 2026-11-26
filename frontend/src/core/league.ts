import * as M from "./maybe.ts";
import type { Maybe } from "./maybe.ts";
import type { Match, Team } from "./types.ts";

export const findById = <T extends { readonly id: string }>(
  items: readonly T[],
  id: string,
): Maybe<T> => M.fromNullable(items.find((item) => item.id === id));

export const teamName = (teams: readonly Team[], id: string): string =>
  M.getOrElse(
    M.map(findById(teams, id), (team) => team.name),
    "Nieznana drużyna",
  );

export const sortedByName = (teams: readonly Team[]): readonly Team[] =>
  teams.toSorted((first, second) => first.name.localeCompare(second.name, "pl"));

export const hasMatches = (matches: readonly Match[], teamId: string): boolean =>
  matches.some((match) => match.homeTeamId === teamId || match.awayTeamId === teamId);

export const scoreText = (match: Match): string => `${match.homeGoals}:${match.awayGoals}`;
