import * as E from "./either.ts";
import { isFields } from "./fields.ts";
import type { Either } from "./either.ts";
import type { Fields } from "./fields.ts";
import type { LeagueData, Match, Team } from "./types.ts";

export const emptyLeague: LeagueData = { teams: [], matches: [] };

export const serializeLeagueData = (league: LeagueData): string =>
  JSON.stringify(league, null, 2);

const parseJson = (text: string): Either<string, unknown> => {
  try {
    return E.right(JSON.parse(text));
  } catch {
    return E.left("Plik danych nie zawiera poprawnego JSON-a");
  }
};

const isGoals = (value: unknown): value is number =>
  typeof value === "number" && Number.isInteger(value) && value >= 0;

const decodeTeam = (value: unknown): Either<string, Team> =>
  isFields(value) && typeof value.id === "string" && typeof value.name === "string"
    ? E.right({ id: value.id, name: value.name })
    : E.left(`Niepoprawna drużyna w pliku danych: ${JSON.stringify(value)}`);

const decodeMatch = (value: unknown): Either<string, Match> =>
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
    : E.left(`Niepoprawny mecz w pliku danych: ${JSON.stringify(value)}`);

const decodeList = <A>(
  fields: Fields,
  name: string,
  decode: (value: unknown) => Either<string, A>,
): Either<string, readonly A[]> => {
  const value = fields[name];
  return Array.isArray(value)
    ? E.traverse(value, decode)
    : E.left(`Pole "${name}" w pliku danych musi być tablicą`);
};

const requireFields = (json: unknown): Either<string, Fields> =>
  isFields(json) ? E.right(json) : E.left("Plik danych musi zawierać obiekt JSON");

export const parseLeagueData = (text: string): Either<string, LeagueData> =>
  E.flatMap(parseJson(text), (json) =>
    E.flatMap(requireFields(json), (fields) =>
      E.flatMap(decodeList(fields, "teams", decodeTeam), (teams) =>
        E.map(decodeList(fields, "matches", decodeMatch), (matches) => ({ teams, matches })),
      ),
    ),
  );
