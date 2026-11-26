import * as E from "./either.ts";
import * as M from "./maybe.ts";
import type { Either } from "./either.ts";
import type { Maybe } from "./maybe.ts";
import type { NewMatch, Team } from "./types.ts";

type Fields = Readonly<Record<string, unknown>>;

type Score = {
  readonly homeGoals: number;
  readonly awayGoals: number;
};

const scorePattern = /^\s*(\d{1,2})\s*:\s*(\d{1,2})\s*$/;

export const parseScore = (input: string): Either<string, Score> => {
  const found = scorePattern.exec(input);
  return found === null
    ? E.left(`Niepoprawny wynik "${input}", oczekiwany format to np. 2:1`)
    : E.right({ homeGoals: Number(found[1]), awayGoals: Number(found[2]) });
};

const isFields = (value: unknown): value is Fields =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const requireFields = (body: unknown): Either<string, Fields> =>
  isFields(body) ? E.right(body) : E.left("Treść żądania musi być obiektem JSON");

const requireText = (fields: Fields, name: string): Either<string, string> => {
  const value = fields[name];
  return typeof value === "string" && value.trim() !== ""
    ? E.right(value.trim())
    : E.left(`Pole "${name}" musi być niepustym tekstem`);
};

export const findTeam = (teams: readonly Team[], id: string): Maybe<Team> =>
  M.fromNullable(teams.find((team) => team.id === id));

const requireTeam = (fields: Fields, name: string, teams: readonly Team[]): Either<string, Team> =>
  E.flatMap(requireText(fields, name), (id) =>
    E.fromMaybe(findTeam(teams, id), `Nie ma drużyny o id "${id}"`),
  );

const requireOpponents = (
  fields: Fields,
  teams: readonly Team[],
): Either<string, { readonly home: Team; readonly away: Team }> =>
  E.flatMap(requireTeam(fields, "homeTeamId", teams), (home) =>
    E.flatMap(requireTeam(fields, "awayTeamId", teams), (away) =>
      home.id === away.id
        ? E.left("Drużyna nie może grać sama ze sobą")
        : E.right({ home, away }),
    ),
  );

const requireScore = (fields: Fields): Either<string, Score> =>
  E.flatMap(requireText(fields, "score"), parseScore);

export const validateNewMatch = (body: unknown, teams: readonly Team[]): Either<string, NewMatch> =>
  E.flatMap(requireFields(body), (fields) =>
    E.flatMap(requireOpponents(fields, teams), ({ home, away }) =>
      E.map(requireScore(fields), (score) => ({
        homeTeamId: home.id,
        awayTeamId: away.id,
        ...score,
      })),
    ),
  );
