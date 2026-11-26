import { computeStandings, goalDifference } from "../core/standings.ts";
import type { Match, Team } from "../core/types.ts";

type Props = {
  readonly teams: readonly Team[];
  readonly matches: readonly Match[];
};

const signed = (value: number): string => (value > 0 ? `+${value}` : String(value));

export const StandingsTable = ({ teams, matches }: Props) => {
  const standings = computeStandings(teams, matches);

  if (standings.length === 0) {
    return <p className="empty">Dodaj drużyny, żeby zobaczyć tabelę.</p>;
  }

  return (
    <div className="table-scroll">
      <table className="standings">
        <thead>
          <tr>
            <th>#</th>
            <th className="team">Drużyna</th>
            <th title="Mecze">M</th>
            <th title="Zwycięstwa">Z</th>
            <th title="Remisy">R</th>
            <th title="Porażki">P</th>
            <th>Bramki</th>
            <th title="Różnica bramek">+/−</th>
            <th>Pkt</th>
          </tr>
        </thead>
        <tbody>
          {standings.map((standing, index) => (
            <tr key={standing.teamId}>
              <td>{index + 1}</td>
              <td className="team">{standing.teamName}</td>
              <td>{standing.played}</td>
              <td>{standing.wins}</td>
              <td>{standing.draws}</td>
              <td>{standing.losses}</td>
              <td>
                {standing.goalsFor}:{standing.goalsAgainst}
              </td>
              <td>{signed(goalDifference(standing))}</td>
              <td className="points">{standing.points}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
