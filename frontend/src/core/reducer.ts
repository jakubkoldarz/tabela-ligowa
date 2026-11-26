import * as E from "./either.ts";
import * as M from "./maybe.ts";
import { matchCommand, scoreCommand, teamCommand } from "./drafts.ts";
import { scoreText } from "./league.ts";
import { emptyMatchDraft, isBusy } from "./state.ts";
import type { Action } from "./actions.ts";
import type { Either } from "./either.ts";
import type { AppState, Command, MatchDraft } from "./state.ts";

const request = (state: AppState, command: Command): AppState =>
  isBusy(state) ? state : { ...state, pending: M.just(command), error: M.nothing };

const submit = (state: AppState, command: Either<string, Command>): AppState =>
  E.fold(
    command,
    (message) => ({ ...state, error: M.just(message) }),
    (valid) => request(state, valid),
  );

const finished = (state: AppState): AppState => ({ ...state, pending: M.nothing });

const withoutTeam = (draft: MatchDraft, teamId: string): MatchDraft => ({
  ...draft,
  homeTeamId: draft.homeTeamId === teamId ? "" : draft.homeTeamId,
  awayTeamId: draft.awayTeamId === teamId ? "" : draft.awayTeamId,
});

export const reducer = (state: AppState, action: Action): AppState => {
  switch (action.type) {
    case "teamDraftChanged":
      return { ...state, teamDraft: action.name };
    case "matchDraftChanged":
      return { ...state, matchDraft: { ...state.matchDraft, [action.field]: action.value } };
    case "teamSubmitted":
      return submit(state, teamCommand(state.teamDraft));
    case "matchSubmitted":
      return submit(state, matchCommand(state.matchDraft));
    case "teamRemoveRequested":
      return request(state, { kind: "removeTeam", teamId: action.teamId });
    case "matchRemoveRequested":
      return request(state, { kind: "removeMatch", matchId: action.matchId });
    case "scoreEditStarted":
      return {
        ...state,
        scoreEdit: M.just({ matchId: action.match.id, score: scoreText(action.match) }),
      };
    case "scoreEditChanged":
      return {
        ...state,
        scoreEdit: M.map(state.scoreEdit, (edit) => ({ ...edit, score: action.score })),
      };
    case "scoreEditCancelled":
      return { ...state, scoreEdit: M.nothing };
    case "scoreEditSubmitted":
      return M.fold(
        state.scoreEdit,
        () => state,
        (edit) => submit(state, scoreCommand(edit)),
      );
    case "reloadRequested":
      return request(state, { kind: "load" });
    case "errorDismissed":
      return { ...state, error: M.nothing };
    case "loaded":
      return { ...finished(state), teams: action.teams, matches: action.matches, loaded: true };
    case "teamAdded":
      return { ...finished(state), teams: [...state.teams, action.team], teamDraft: "" };
    case "teamRemoved":
      return {
        ...finished(state),
        teams: state.teams.filter((team) => team.id !== action.team.id),
        matchDraft: withoutTeam(state.matchDraft, action.team.id),
      };
    case "matchAdded":
      return {
        ...finished(state),
        matches: [...state.matches, action.match],
        matchDraft: emptyMatchDraft,
      };
    case "matchUpdated":
      return {
        ...finished(state),
        matches: state.matches.map((match) => (match.id === action.match.id ? action.match : match)),
        scoreEdit: M.nothing,
      };
    case "matchRemoved":
      return {
        ...finished(state),
        matches: state.matches.filter((match) => match.id !== action.match.id),
        scoreEdit: M.flatMap(state.scoreEdit, (edit) =>
          edit.matchId === action.match.id ? M.nothing : M.just(edit),
        ),
      };
    case "commandFailed":
      return { ...finished(state), error: M.just(action.message) };
  }
};
