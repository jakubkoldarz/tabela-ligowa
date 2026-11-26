import { readFileSync, renameSync, writeFileSync } from "node:fs";
import * as E from "../core/either.ts";
import { emptyLeague, parseLeagueData, serializeLeagueData } from "../core/league-data.ts";
import type { Either } from "../core/either.ts";
import type { LeagueData } from "../core/types.ts";

const isMissingFile = (error: unknown): boolean =>
  error instanceof Error && "code" in error && error.code === "ENOENT";

export const loadLeague = (filePath: string): Either<string, LeagueData> => {
  try {
    const text = readFileSync(filePath, "utf8");
    return parseLeagueData(text);
  } catch (error) {
    return isMissingFile(error)
      ? E.right(emptyLeague)
      : E.left(`Nie można odczytać pliku ${filePath}`);
  }
};

export const saveLeague = (filePath: string, league: LeagueData): void => {
  const tempPath = `${filePath}.tmp`;
  writeFileSync(tempPath, serializeLeagueData(league), "utf8");
  renameSync(tempPath, filePath);
};
