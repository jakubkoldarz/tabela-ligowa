import { hasMatches, sortedByName } from "../core/league.ts";
import type { Dispatch } from "react";
import type { Action } from "../core/actions.ts";
import type { Match, Team } from "../core/types.ts";

type Props = {
  readonly teams: readonly Team[];
  readonly matches: readonly Match[];
  readonly draft: string;
  readonly busy: boolean;
  readonly dispatch: Dispatch<Action>;
};

export const TeamPanel = ({ teams, matches, draft, busy, dispatch }: Props) => (
  <>
    <form
      className="team-form"
      onSubmit={(event) => {
        event.preventDefault();
        dispatch({ type: "teamSubmitted" });
      }}
    >
      <input
        aria-label="Nazwa drużyny"
        placeholder="Nazwa drużyny"
        maxLength={40}
        value={draft}
        onChange={(event) => dispatch({ type: "teamDraftChanged", name: event.target.value })}
      />
      <button type="submit" disabled={busy}>
        Dodaj
      </button>
    </form>
    {teams.length === 0 ? (
      <p className="empty">Nie ma jeszcze żadnych drużyn.</p>
    ) : (
      <ul className="team-list">
        {sortedByName(teams).map((team) => {
          const locked = hasMatches(matches, team.id);
          return (
            <li key={team.id}>
              <span>{team.name}</span>
              <button
                type="button"
                className="danger"
                disabled={busy || locked}
                title={locked ? "Najpierw usuń mecze tej drużyny" : "Usuń drużynę"}
                onClick={() => dispatch({ type: "teamRemoveRequested", teamId: team.id })}
              >
                Usuń
              </button>
            </li>
          );
        })}
      </ul>
    )}
  </>
);
