import * as E from "./core/either.ts";
import { createApp } from "./shell/app.ts";
import { dataFile, port } from "./shell/config.ts";
import { createLeagueStore } from "./shell/league-store.ts";
import { loadLeague, saveLeague } from "./shell/storage.ts";
import type { LeagueData } from "./core/types.ts";

const startServer = (league: LeagueData): void => {
  const store = createLeagueStore(league, (next) => saveLeague(dataFile, next));
  createApp(store).listen(port, () => {
    console.log(`Backend nasłuchuje na porcie ${port}`);
  });
};

const stopWithError = (error: string): void => {
  console.error(error);
  process.exitCode = 1;
};

E.fold(loadLeague(dataFile), stopWithError, startServer);
