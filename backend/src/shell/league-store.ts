import type { LeagueData } from "../core/types.ts";

export type LeagueStore = {
  readonly current: () => LeagueData;
  readonly replace: (next: LeagueData) => void;
};

export const createLeagueStore = (
  initial: LeagueData,
  persist: (league: LeagueData) => void,
): LeagueStore => {
  let league = initial;

  return {
    current: () => league,
    replace: (next) => {
      persist(next);
      league = next;
    },
  };
};
