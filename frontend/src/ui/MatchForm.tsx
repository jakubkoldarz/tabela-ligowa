import { sortedByName } from "../core/league.ts";
import type { ChangeEvent, Dispatch } from "react";
import type { Action } from "../core/actions.ts";
import type { MatchDraft } from "../core/state.ts";
import type { Team } from "../core/types.ts";

type Props = {
  readonly teams: readonly Team[];
  readonly draft: MatchDraft;
  readonly busy: boolean;
  readonly dispatch: Dispatch<Action>;
};

export const MatchForm = ({ teams, draft, busy, dispatch }: Props) => {
  const options = sortedByName(teams).map((team) => (
    <option key={team.id} value={team.id}>
      {team.name}
    </option>
  ));

  const change =
    (field: keyof MatchDraft) => (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      dispatch({ type: "matchDraftChanged", field, value: event.target.value });

  return (
    <form
      className="match-form"
      onSubmit={(event) => {
        event.preventDefault();
        dispatch({ type: "matchSubmitted" });
      }}
    >
      <select aria-label="Gospodarz" value={draft.homeTeamId} onChange={change("homeTeamId")}>
        <option value="">Gospodarz</option>
        {options}
      </select>
      <input
        className="score-input"
        aria-label="Wynik"
        placeholder="2:1"
        value={draft.score}
        onChange={change("score")}
      />
      <select aria-label="Gość" value={draft.awayTeamId} onChange={change("awayTeamId")}>
        <option value="">Gość</option>
        {options}
      </select>
      <button type="submit" disabled={busy}>
        Dodaj mecz
      </button>
    </form>
  );
};
