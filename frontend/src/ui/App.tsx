import { isBusy } from "../core/state.ts";
import { useLeague } from "../shell/use-league.ts";
import { ErrorBanner } from "./ErrorBanner.tsx";
import { LoadingPanel } from "./LoadingPanel.tsx";
import { MatchForm } from "./MatchForm.tsx";
import { MatchList } from "./MatchList.tsx";
import { StandingsTable } from "./StandingsTable.tsx";
import { TeamPanel } from "./TeamPanel.tsx";

export const App = () => {
  const [state, dispatch] = useLeague();
  const busy = isBusy(state);

  return (
    <main className="page">
      <header className="page-header">
        <h1>Tabela ligowa</h1>
        {busy && state.loaded ? <span className="status">Zapisywanie…</span> : null}
      </header>
      <ErrorBanner error={state.error} dispatch={dispatch} />
      {state.loaded ? (
        <div className="layout">
          <section className="card wide">
            <h2>Tabela</h2>
            <StandingsTable teams={state.teams} matches={state.matches} />
          </section>
          <section className="card">
            <h2>Mecze</h2>
            <MatchForm
              teams={state.teams}
              draft={state.matchDraft}
              busy={busy}
              dispatch={dispatch}
            />
            <MatchList
              teams={state.teams}
              matches={state.matches}
              scoreEdit={state.scoreEdit}
              busy={busy}
              dispatch={dispatch}
            />
          </section>
          <section className="card">
            <h2>Drużyny</h2>
            <TeamPanel
              teams={state.teams}
              matches={state.matches}
              draft={state.teamDraft}
              busy={busy}
              dispatch={dispatch}
            />
          </section>
        </div>
      ) : (
        <LoadingPanel busy={busy} dispatch={dispatch} />
      )}
    </main>
  );
};
