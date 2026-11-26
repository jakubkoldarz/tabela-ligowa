import type { MatchDraft } from "./state.ts";
import type { Match, Team } from "./types.ts";

export type Action =
  | { readonly type: "teamDraftChanged"; readonly name: string }
  | { readonly type: "matchDraftChanged"; readonly field: keyof MatchDraft; readonly value: string }
  | { readonly type: "teamSubmitted" }
  | { readonly type: "matchSubmitted" }
  | { readonly type: "teamRemoveRequested"; readonly teamId: string }
  | { readonly type: "matchRemoveRequested"; readonly matchId: string }
  | { readonly type: "scoreEditStarted"; readonly match: Match }
  | { readonly type: "scoreEditChanged"; readonly score: string }
  | { readonly type: "scoreEditCancelled" }
  | { readonly type: "scoreEditSubmitted" }
  | { readonly type: "reloadRequested" }
  | { readonly type: "errorDismissed" }
  | { readonly type: "loaded"; readonly teams: readonly Team[]; readonly matches: readonly Match[] }
  | { readonly type: "teamAdded"; readonly team: Team }
  | { readonly type: "teamRemoved"; readonly team: Team }
  | { readonly type: "matchAdded"; readonly match: Match }
  | { readonly type: "matchUpdated"; readonly match: Match }
  | { readonly type: "matchRemoved"; readonly match: Match }
  | { readonly type: "commandFailed"; readonly message: string };
