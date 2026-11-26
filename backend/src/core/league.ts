import * as E from "./either.ts";
import { findById } from "./find.ts";
import { validateNewMatch, validateScoreChange } from "./match-validation.ts";
import { conflict, invalid, notFound } from "./problem.ts";
import { validateNewTeam } from "./team-validation.ts";
import type { Either } from "./either.ts";
import type { Problem } from "./problem.ts";
import type { LeagueData, Match, NewMatch, NewTeam, Team } from "./types.ts";

export type LeagueChange<T> = {
  readonly league: LeagueData;
  readonly value: T;
};

const sameName = (first: string, second: string): boolean =>
  first.toLocaleLowerCase("pl") === second.toLocaleLowerCase("pl");

const playsIn = (teamId: string) => (match: Match): boolean =>
  match.homeTeamId === teamId || match.awayTeamId === teamId;

const isSamePairing = (newMatch: NewMatch) => (match: Match): boolean =>
  match.homeTeamId === newMatch.homeTeamId && match.awayTeamId === newMatch.awayTeamId;

const requireTeam = (league: LeagueData, id: string): Either<Problem, Team> =>
  E.fromMaybe(findById(league.teams, id), notFound(`Nie ma drużyny o id "${id}"`));

const requireMatch = (league: LeagueData, id: string): Either<Problem, Match> =>
  E.fromMaybe(findById(league.matches, id), notFound(`Nie ma meczu o id "${id}"`));

const requireUniqueName = (league: LeagueData, newTeam: NewTeam): Either<Problem, NewTeam> =>
  league.teams.some((team) => sameName(team.name, newTeam.name))
    ? E.left(conflict(`Drużyna "${newTeam.name}" już istnieje`))
    : E.right(newTeam);

const requireNoMatches = (league: LeagueData, team: Team): Either<Problem, Team> =>
  league.matches.some(playsIn(team.id))
    ? E.left(conflict(`Drużyna "${team.name}" ma rozegrane mecze, najpierw je usuń`))
    : E.right(team);

const requireNotPlayed = (league: LeagueData, newMatch: NewMatch): Either<Problem, NewMatch> =>
  league.matches.some(isSamePairing(newMatch))
    ? E.left(conflict("Ten mecz już się odbył, para gospodarz–gość gra ze sobą tylko raz"))
    : E.right(newMatch);

export const addTeam = (
  league: LeagueData,
  body: unknown,
  id: string,
): Either<Problem, LeagueChange<Team>> => {
  const validated = E.mapLeft(validateNewTeam(body), invalid);
  const unique = E.flatMap(validated, (newTeam) => requireUniqueName(league, newTeam));
  return E.map(unique, (newTeam) => {
    const team = { id, ...newTeam };
    return { league: { ...league, teams: [...league.teams, team] }, value: team };
  });
};

export const removeTeam = (league: LeagueData, id: string): Either<Problem, LeagueChange<Team>> => {
  const removable = E.flatMap(requireTeam(league, id), (team) => requireNoMatches(league, team));
  return E.map(removable, (team) => ({
    league: { ...league, teams: league.teams.filter((other) => other.id !== team.id) },
    value: team,
  }));
};

export const addMatch = (
  league: LeagueData,
  body: unknown,
  id: string,
): Either<Problem, LeagueChange<Match>> => {
  const validated = E.mapLeft(validateNewMatch(body, league.teams), invalid);
  const notPlayed = E.flatMap(validated, (newMatch) => requireNotPlayed(league, newMatch));
  return E.map(notPlayed, (newMatch) => {
    const match = { id, ...newMatch };
    return { league: { ...league, matches: [...league.matches, match] }, value: match };
  });
};

export const updateMatchScore = (
  league: LeagueData,
  id: string,
  body: unknown,
): Either<Problem, LeagueChange<Match>> => {
  const found = requireMatch(league, id);
  const score = E.mapLeft(validateScoreChange(body), invalid);
  const updated = E.flatMap(found, (match) => E.map(score, (newScore) => ({ ...match, ...newScore })));
  return E.map(updated, (match) => ({
    league: {
      ...league,
      matches: league.matches.map((other) => (other.id === match.id ? match : other)),
    },
    value: match,
  }));
};

export const removeMatch = (league: LeagueData, id: string): Either<Problem, LeagueChange<Match>> =>
  E.map(requireMatch(league, id), (match) => ({
    league: { ...league, matches: league.matches.filter((other) => other.id !== match.id) },
    value: match,
  }));
