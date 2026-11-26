import * as M from "./maybe.ts";
import type { Maybe } from "./maybe.ts";
import type { Match, Team } from "./types.ts";

export type MatchDraft = {
  readonly homeTeamId: string;
  readonly awayTeamId: string;
  readonly score: string;
};

export type ScoreEdit = {
  readonly matchId: string;
  readonly score: string;
};

export type Command =
  | { readonly kind: "load" }
  | { readonly kind: "addTeam"; readonly name: string }
  | { readonly kind: "removeTeam"; readonly teamId: string }
  | {
      readonly kind: "addMatch";
      readonly homeTeamId: string;
      readonly awayTeamId: string;
      readonly score: string;
    }
  | { readonly kind: "updateScore"; readonly matchId: string; readonly score: string }
  | { readonly kind: "removeMatch"; readonly matchId: string };

export type AppState = {
  readonly teams: readonly Team[];
  readonly matches: readonly Match[];
  readonly loaded: boolean;
  readonly pending: Maybe<Command>;
  readonly error: Maybe<string>;
  readonly teamDraft: string;
  readonly matchDraft: MatchDraft;
  readonly scoreEdit: Maybe<ScoreEdit>;
};

export const emptyMatchDraft: MatchDraft = { homeTeamId: "", awayTeamId: "", score: "" };

export const initialState: AppState = {
  teams: [],
  matches: [],
  loaded: false,
  pending: M.just({ kind: "load" }),
  error: M.nothing,
  teamDraft: "",
  matchDraft: emptyMatchDraft,
  scoreEdit: M.nothing,
};

export const isBusy = (state: AppState): boolean => state.pending.kind === "just";

export const editedScore = (scoreEdit: Maybe<ScoreEdit>, matchId: string): Maybe<string> =>
  M.flatMap(scoreEdit, (edit) => (edit.matchId === matchId ? M.just(edit.score) : M.nothing));
