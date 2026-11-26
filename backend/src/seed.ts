import { dataFile } from "./shell/config.ts";
import { saveLeague } from "./shell/storage.ts";
import type { LeagueData } from "./core/types.ts";

const sampleLeague: LeagueData = {
  teams: [
    { id: "lech", name: "Lech Poznań" },
    { id: "legia", name: "Legia Warszawa" },
    { id: "rakow", name: "Raków Częstochowa" },
    { id: "jagiellonia", name: "Jagiellonia Białystok" },
    { id: "pogon", name: "Pogoń Szczecin" },
    { id: "gornik", name: "Górnik Zabrze" },
  ],
  matches: [
    { id: "m1", homeTeamId: "lech", awayTeamId: "legia", homeGoals: 2, awayGoals: 1 },
    { id: "m2", homeTeamId: "rakow", awayTeamId: "jagiellonia", homeGoals: 1, awayGoals: 1 },
    { id: "m3", homeTeamId: "pogon", awayTeamId: "gornik", homeGoals: 3, awayGoals: 0 },
    { id: "m4", homeTeamId: "legia", awayTeamId: "rakow", homeGoals: 0, awayGoals: 2 },
    { id: "m5", homeTeamId: "jagiellonia", awayTeamId: "lech", homeGoals: 2, awayGoals: 2 },
    { id: "m6", homeTeamId: "gornik", awayTeamId: "legia", homeGoals: 1, awayGoals: 3 },
  ],
};

saveLeague(dataFile, sampleLeague);
console.log(`Zapisano przykładowe dane do ${dataFile}, zrestartuj backend`);
