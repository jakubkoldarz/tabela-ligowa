import * as M from "../core/maybe.ts";
import { scoreText, teamName } from "../core/league.ts";
import { editedScore } from "../core/state.ts";
import type { Dispatch } from "react";
import type { Action } from "../core/actions.ts";
import type { Maybe } from "../core/maybe.ts";
import type { ScoreEdit } from "../core/state.ts";
import type { Match, Team } from "../core/types.ts";

type RowProps = {
  readonly match: Match;
  readonly teams: readonly Team[];
  readonly editing: Maybe<string>;
  readonly busy: boolean;
  readonly dispatch: Dispatch<Action>;
};

const MatchRow = ({ match, teams, editing, busy, dispatch }: RowProps) => {
  const home = <span className="match-team home">{teamName(teams, match.homeTeamId)}</span>;
  const away = <span className="match-team away">{teamName(teams, match.awayTeamId)}</span>;

  return M.fold(
    editing,
    () => (
      <li className="match">
        {home}
        <span className="match-score">{scoreText(match)}</span>
        {away}
        <span className="match-actions">
          <button
            type="button"
            className="secondary"
            disabled={busy}
            onClick={() => dispatch({ type: "scoreEditStarted", match })}
          >
            Edytuj
          </button>
          <button
            type="button"
            className="danger"
            disabled={busy}
            onClick={() => dispatch({ type: "matchRemoveRequested", matchId: match.id })}
          >
            Usuń
          </button>
        </span>
      </li>
    ),
    (score) => (
      <li className="match">
        <form
          className="match-edit"
          onSubmit={(event) => {
            event.preventDefault();
            dispatch({ type: "scoreEditSubmitted" });
          }}
        >
          {home}
          <input
            className="score-input"
            aria-label="Nowy wynik"
            autoFocus
            value={score}
            onChange={(event) => dispatch({ type: "scoreEditChanged", score: event.target.value })}
          />
          {away}
          <span className="match-actions">
            <button type="submit" disabled={busy}>
              Zapisz
            </button>
            <button
              type="button"
              className="secondary"
              onClick={() => dispatch({ type: "scoreEditCancelled" })}
            >
              Anuluj
            </button>
          </span>
        </form>
      </li>
    ),
  );
};

type Props = {
  readonly teams: readonly Team[];
  readonly matches: readonly Match[];
  readonly scoreEdit: Maybe<ScoreEdit>;
  readonly busy: boolean;
  readonly dispatch: Dispatch<Action>;
};

export const MatchList = ({ teams, matches, scoreEdit, busy, dispatch }: Props) =>
  matches.length === 0 ? (
    <p className="empty">Nie ma jeszcze żadnych meczów.</p>
  ) : (
    <ul className="match-list">
      {matches.toReversed().map((match) => (
        <MatchRow
          key={match.id}
          match={match}
          teams={teams}
          editing={editedScore(scoreEdit, match.id)}
          busy={busy}
          dispatch={dispatch}
        />
      ))}
    </ul>
  );
