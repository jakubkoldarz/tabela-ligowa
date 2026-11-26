import * as E from "./either.ts";
import type { Either } from "./either.ts";
import type { Command, MatchDraft, ScoreEdit } from "./state.ts";

const requireFilled = (value: string, message: string): Either<string, string> =>
  value.trim() === "" ? E.left(message) : E.right(value.trim());

export const teamCommand = (name: string): Either<string, Command> =>
  E.map(requireFilled(name, "Wpisz nazwę drużyny"), (filled): Command => ({
    kind: "addTeam",
    name: filled,
  }));

export const matchCommand = (draft: MatchDraft): Either<string, Command> =>
  E.flatMap(requireFilled(draft.homeTeamId, "Wybierz gospodarza"), (homeTeamId) =>
    E.flatMap(requireFilled(draft.awayTeamId, "Wybierz gościa"), (awayTeamId) =>
      E.map(requireFilled(draft.score, "Wpisz wynik, np. 2:1"), (score): Command => ({
        kind: "addMatch",
        homeTeamId,
        awayTeamId,
        score,
      })),
    ),
  );

export const scoreCommand = (edit: ScoreEdit): Either<string, Command> =>
  E.map(requireFilled(edit.score, "Wpisz wynik, np. 2:1"), (score): Command => ({
    kind: "updateScore",
    matchId: edit.matchId,
    score,
  }));
