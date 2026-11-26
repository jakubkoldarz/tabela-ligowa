import * as E from "./either.ts";
import { isFields } from "./fields.ts";
import type { Either } from "./either.ts";
import type { Match, Team } from "./types.ts";

export type League = {
  readonly teams: readonly Team[];
  readonly matches: readonly Match[];
};

const isGoals = (value: unknown): value is number =>
  typeof value === "number" && Number.isInteger(value) && value >= 0;

export const decodeTeam = (value: unknown): Either<string, Team> =>
  isFields(value) && typeof value.id === "string" && typeof value.name === "string"
    ? E.right({ id: value.id, name: value.name })
    : E.left("Serwer zwrócił niepoprawną drużynę");

export const decodeMatch = (value: unknown): Either<string, Match> =>
  isFields(value) &&
  typeof value.id === "string" &&
  typeof value.homeTeamId === "string" &&
  typeof value.awayTeamId === "string" &&
  isGoals(value.homeGoals) &&
  isGoals(value.awayGoals)
    ? E.right({
        id: value.id,
        homeTeamId: value.homeTeamId,
        awayTeamId: value.awayTeamId,
        homeGoals: value.homeGoals,
        awayGoals: value.awayGoals,
      })
    : E.left("Serwer zwrócił niepoprawny mecz");

const decodeList = <A>(
  value: unknown,
  decode: (item: unknown) => Either<string, A>,
): Either<string, readonly A[]> =>
  Array.isArray(value) ? E.traverse(value, decode) : E.left("Serwer zwrócił niepoprawną listę");

export const decodeLeague = (value: unknown): Either<string, League> =>
  isFields(value)
    ? E.flatMap(decodeList(value.teams, decodeTeam), (teams) =>
        E.map(decodeList(value.matches, decodeMatch), (matches) => ({ teams, matches })),
      )
    : E.left("Serwer zwrócił niepoprawne dane ligi");

export const errorMessageOf = (body: unknown): string =>
  isFields(body) && typeof body.error === "string" ? body.error : "Serwer zwrócił nieznany błąd";
