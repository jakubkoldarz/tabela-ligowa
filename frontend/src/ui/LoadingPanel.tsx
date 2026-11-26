import type { Dispatch } from "react";
import type { Action } from "../core/actions.ts";

type Props = {
  readonly busy: boolean;
  readonly dispatch: Dispatch<Action>;
};

export const LoadingPanel = ({ busy, dispatch }: Props) =>
  busy ? (
    <p className="loading">Wczytywanie danych…</p>
  ) : (
    <div className="loading">
      <p>Nie udało się wczytać danych.</p>
      <button type="button" onClick={() => dispatch({ type: "reloadRequested" })}>
        Spróbuj ponownie
      </button>
    </div>
  );
