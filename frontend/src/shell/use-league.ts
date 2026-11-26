import { useEffect, useReducer } from "react";
import { reducer } from "../core/reducer.ts";
import { actionAfter, requestFor } from "../core/requests.ts";
import { initialState } from "../core/state.ts";
import { send } from "./http.ts";
import type { Dispatch } from "react";
import type { Action } from "../core/actions.ts";
import type { AppState } from "../core/state.ts";

export const useLeague = (): readonly [AppState, Dispatch<Action>] => {
  const [state, dispatch] = useReducer(reducer, initialState);
  const { pending } = state;

  useEffect(() => {
    if (pending.kind === "nothing") {
      return;
    }
    const command = pending.value;
    let ignored = false;
    send(requestFor(command)).then((response) => {
      if (!ignored) {
        dispatch(actionAfter(command, response));
      }
    });
    return () => {
      ignored = true;
    };
  }, [pending]);

  return [state, dispatch];
};
