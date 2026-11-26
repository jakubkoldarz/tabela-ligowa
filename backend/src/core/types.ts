export type Team = {
  readonly id: string;
  readonly name: string;
};

export type Match = {
  readonly id: string;
  readonly homeTeamId: string;
  readonly awayTeamId: string;
  readonly homeGoals: number;
  readonly awayGoals: number;
};

export type NewMatch = Omit<Match, "id">;
