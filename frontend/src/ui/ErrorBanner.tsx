import * as M from "../core/maybe.ts";
import type { Dispatch, ReactNode } from "react";
import type { Action } from "../core/actions.ts";
import type { Maybe } from "../core/maybe.ts";

type Props = {
  readonly error: Maybe<string>;
  readonly dispatch: Dispatch<Action>;
};

export const ErrorBanner = ({ error, dispatch }: Props) =>
  M.fold(
    error,
    (): ReactNode => null,
    (message) => (
      <div className="error" role="alert">
        <span>{message}</span>
        <button
          type="button"
          aria-label="Zamknij komunikat"
          onClick={() => dispatch({ type: "errorDismissed" })}
        >
          ×
        </button>
      </div>
    ),
  );
