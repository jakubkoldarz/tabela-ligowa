import { randomUUID } from "node:crypto";
import express from "express";
import * as E from "../core/either.ts";
import { addMatch, addTeam, removeMatch, removeTeam, updateMatchScore } from "../core/league.ts";
import type { ErrorRequestHandler, Express, Response } from "express";
import type { Either } from "../core/either.ts";
import type { LeagueChange } from "../core/league.ts";
import type { Problem } from "../core/problem.ts";
import type { LeagueStore } from "./league-store.ts";

const statusOf: Readonly<Record<Problem["kind"], number>> = {
  invalid: 400,
  "not-found": 404,
  conflict: 409,
};

const handleError: ErrorRequestHandler = (error, _req, res, _next) => {
  if (error instanceof SyntaxError) {
    res.status(400).json({ error: "Treść żądania nie jest poprawnym JSON-em" });
    return;
  }
  console.error(error);
  res.status(500).json({ error: "Błąd serwera" });
};

export const createApp = (store: LeagueStore): Express => {
  const app = express();
  app.use(express.json());

  const applyChange = <T>(
    res: Response,
    change: Either<Problem, LeagueChange<T>>,
    successStatus: number,
  ): void => {
    E.fold(
      change,
      (problem) => {
        res.status(statusOf[problem.kind]).json({ error: problem.message });
      },
      ({ league, value }) => {
        store.replace(league);
        res.status(successStatus).json(value);
      },
    );
  };

  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok" });
  });

  app.get("/api/league", (_req, res) => {
    res.json(store.current());
  });

  app.get("/api/teams", (_req, res) => {
    res.json(store.current().teams);
  });

  app.post("/api/teams", (req, res) => {
    applyChange(res, addTeam(store.current(), req.body, randomUUID()), 201);
  });

  app.delete("/api/teams/:id", (req, res) => {
    applyChange(res, removeTeam(store.current(), req.params.id), 200);
  });

  app.get("/api/matches", (_req, res) => {
    res.json(store.current().matches);
  });

  app.post("/api/matches", (req, res) => {
    applyChange(res, addMatch(store.current(), req.body, randomUUID()), 201);
  });

  app.patch("/api/matches/:id", (req, res) => {
    applyChange(res, updateMatchScore(store.current(), req.params.id, req.body), 200);
  });

  app.delete("/api/matches/:id", (req, res) => {
    applyChange(res, removeMatch(store.current(), req.params.id), 200);
  });

  app.use((_req, res) => {
    res.status(404).json({ error: "Nie ma takiego adresu" });
  });

  app.use(handleError);

  return app;
};
