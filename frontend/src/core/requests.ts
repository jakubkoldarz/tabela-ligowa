import * as E from "./either.ts";
import { decodeLeague, decodeMatch, decodeTeam } from "./decode.ts";
import type { Action } from "./actions.ts";
import type { Either } from "./either.ts";
import type { Command } from "./state.ts";

export type HttpRequest = {
  readonly method: "GET" | "POST" | "PATCH" | "DELETE";
  readonly path: string;
  readonly body?: object;
};

const teamPath = (teamId: string): string => `/api/teams/${encodeURIComponent(teamId)}`;

const matchPath = (matchId: string): string => `/api/matches/${encodeURIComponent(matchId)}`;

export const requestFor = (command: Command): HttpRequest => {
  switch (command.kind) {
    case "load":
      return { method: "GET", path: "/api/league" };
    case "addTeam":
      return { method: "POST", path: "/api/teams", body: { name: command.name } };
    case "removeTeam":
      return { method: "DELETE", path: teamPath(command.teamId) };
    case "addMatch":
      return {
        method: "POST",
        path: "/api/matches",
        body: {
          homeTeamId: command.homeTeamId,
          awayTeamId: command.awayTeamId,
          score: command.score,
        },
      };
    case "updateScore":
      return { method: "PATCH", path: matchPath(command.matchId), body: { score: command.score } };
    case "removeMatch":
      return { method: "DELETE", path: matchPath(command.matchId) };
  }
};

const failed = (message: string): Action => ({ type: "commandFailed", message });

const decoded = <A>(
  response: Either<string, unknown>,
  decode: (value: unknown) => Either<string, A>,
  toAction: (value: A) => Action,
): Action => E.fold(E.flatMap(response, decode), failed, toAction);

export const actionAfter = (command: Command, response: Either<string, unknown>): Action => {
  switch (command.kind) {
    case "load":
      return decoded(response, decodeLeague, (league) => ({ type: "loaded", ...league }));
    case "addTeam":
      return decoded(response, decodeTeam, (team) => ({ type: "teamAdded", team }));
    case "removeTeam":
      return decoded(response, decodeTeam, (team) => ({ type: "teamRemoved", team }));
    case "addMatch":
      return decoded(response, decodeMatch, (match) => ({ type: "matchAdded", match }));
    case "updateScore":
      return decoded(response, decodeMatch, (match) => ({ type: "matchUpdated", match }));
    case "removeMatch":
      return decoded(response, decodeMatch, (match) => ({ type: "matchRemoved", match }));
  }
};
