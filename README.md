# Tabela ligowa

Aplikacja do prowadzenia tabeli ligowej. Dodaje się drużyny i wyniki meczów, a tabela (punkty, bilans bramek, kolejność) liczy się na bieżąco.

Projekt ma dwie części, każda w osobnym kontenerze:

- `backend/`: Express 5 + TypeScript. Przechowuje drużyny i mecze w pliku JSON i sprawdza poprawność danych.
- `frontend/`: React 19 + TypeScript + Vite. Liczy tabelę i pozwala edytować dane.

## Uruchomienie

Potrzebny jest tylko Docker z Docker Compose.

```
docker compose up --build
```

Aplikacja jest pod adresem http://localhost:8080.

Na starcie liga jest pusta. Przykładowe dane do testów (6 drużyn, 6 meczów) można wgrać tak:

```
docker compose exec backend npm run seed
docker compose restart backend
```

Seed nadpisuje cały plik z danymi. Restart jest potrzebny, bo backend wczytuje plik tylko przy starcie i potem trzyma dane w pamięci.

Dane leżą w wolumenie `league-data`, więc zostają po `docker compose down`. Kasuje je dopiero `docker compose down -v`.

## Struktura

```
backend/
  src/core/     czysta logika: Maybe, Either, walidacja, operacje na lidze
  src/shell/    efekty uboczne: HTTP, plik JSON, stan w pamięci, konfiguracja
  src/index.ts  start serwera
  src/seed.ts   przykładowe dane
frontend/
  src/core/     czysta logika: Maybe, Either, liczenie tabeli, reducer, dekodowanie odpowiedzi
  src/shell/    efekty uboczne: fetch, hook z useReducer i useEffect
  src/ui/       komponenty React
  nginx.conf    serwowanie aplikacji i proxy /api do backendu
docker-compose.yml
```

W obu częściach podział jest ten sam: Functional Core, Imperative Shell. W `core/` są tylko czyste funkcje, bez `fetch`, `fs`, `Math.random()`, `Date`, `crypto.randomUUID()` i `process.env`. Wszystko, co dotyka świata zewnętrznego, jest w `shell/`. Shell zbiera dane wejściowe, woła funkcję z core i wykonuje to, co z niej wyszło.

Przykład z backendu, dodanie meczu ([backend/src/shell/app.ts](backend/src/shell/app.ts)):

```ts
app.post("/api/matches", (req, res) => {
  applyChange(res, addMatch(store.current(), req.body, randomUUID()), 201);
});
```

`addMatch` ([backend/src/core/league.ts](backend/src/core/league.ts)) dostaje aktualną ligę, treść żądania i gotowe id. Nic nie zapisuje, tylko zwraca `Either`: błąd albo nową ligę z dodanym meczem. Losowanie id, zapis do pliku i odpowiedź HTTP są w shellu.

### Docker

- Backend: obraz `node:26-alpine`. Node 26 uruchamia pliki `.ts` bezpośrednio (usuwa same typy), więc nie ma kroku kompilacji. `tsc` tylko sprawdza typy w osobnym etapie Dockerfile'a i przy błędzie obraz się nie zbuduje. Proces działa jako użytkownik `node`, nie root.
- Frontend: Vite buduje aplikację w etapie z Node, a końcowy obraz to sam nginx z plikami z `dist/`.
- nginx przekazuje `/api/` do `http://backend:3000`. `backend` to nazwa serwisu z `docker-compose.yml`. Backend nie wystawia portu na zewnątrz, cały ruch idzie przez nginx, więc CORS nie jest potrzebny.

## Gdzie jest programowanie funkcyjne

### Maybe i Either

Oba typy są napisane od zera, bez fp-ts ([maybe.ts](backend/src/core/maybe.ts), [either.ts](backend/src/core/either.ts)). To unie typów rozróżniane polem `kind`:

```ts
type Maybe<T> = { kind: "just"; value: T } | { kind: "nothing" };
type Either<E, A> = { kind: "left"; error: E } | { kind: "right"; value: A };
```

Dostępne funkcje to `map`, `flatMap`, `getOrElse` i `fold`. `Either` ma dodatkowo:

- `mapLeft`: zmiana typu błędu;
- `fromMaybe`: zamiana `Maybe` na `Either` z podanym błędem;
- `traverse`: zamiana listy na `Either` z listą wyników, przerywana na pierwszym błędzie.

Pliki w backendzie i frontendzie są identyczne. Są skopiowane, żeby nie robić osobnego wspólnego pakietu.

**Maybe** jest tam, gdzie brak wartości to normalna sytuacja, a nie błąd:

- `findById`: szukanie drużyny albo meczu po id ([backend/src/core/find.ts](backend/src/core/find.ts), [frontend/src/core/league.ts](frontend/src/core/league.ts)).
- `teamName`: nazwa drużyny do wyświetlenia. Jeśli drużyny nie ma, `getOrElse` daje „Nieznana drużyna”.
- `applyResult` w liczeniu tabeli: wynik drużyny, której nie ma na liście, jest pomijany.
- W stanie frontendu `error` (komunikat do pokazania) i `scoreEdit` (mecz w edycji) to `Maybe`, a nie `null`:
  - w reducerze `M.map` zmienia wpisywany wynik, a `M.flatMap` zamyka edycję, gdy edytowany mecz został usunięty;
  - w komponentach `ErrorBanner` i `MatchRow` widok wybiera `M.fold`.
- `pending` to komenda czekająca na wysłanie do serwera (opis niżej).

**Either** jest tam, gdzie coś może się nie udać i trzeba wiedzieć dlaczego:

- Walidacja żądań w backendzie ([match-validation.ts](backend/src/core/match-validation.ts), [team-validation.ts](backend/src/core/team-validation.ts)). Kolejne sprawdzenia łączy `flatMap`: obiekt JSON → gospodarz istnieje → gość istnieje → to nie ta sama drużyna → wynik w formacie `2:1`. Pierwszy błąd przerywa łańcuch.
- `parseScore` zamienia `"2:1"` na `{ homeGoals: 2, awayGoals: 1 }`.
- Reguły ligi w [backend/src/core/league.ts](backend/src/core/league.ts): nazwa zajęta, para już grała, drużyna ma mecze. Walidacja zwraca błąd jako tekst, a `mapLeft` zamienia go na `Problem` z rodzajem (`invalid`, `not-found`, `conflict`). Shell zamienia rodzaj na kod HTTP: 400, 404 albo 409.
- Wczytanie pliku z danymi ([backend/src/core/league-data.ts](backend/src/core/league-data.ts)). `JSON.parse` rzuca wyjątek, więc tu jest opakowany w `Either`. Potem każda drużyna i każdy mecz są sprawdzane przez `traverse`. Jeśli plik jest uszkodzony, serwer się nie uruchamia (`fold` w `index.ts`), zamiast nadpisać plik pustą ligą.
- We frontendzie:
  - walidacja formularzy ([drafts.ts](frontend/src/core/drafts.ts));
  - sprawdzanie odpowiedzi serwera ([decode.ts](frontend/src/core/decode.ts));
  - samo `fetch` ([frontend/src/shell/http.ts](frontend/src/shell/http.ts)). `send` zwraca `Either<string, unknown>` i nigdy nie rzuca wyjątku.

### map, filter, reduce, flatMap

Najwięcej jest w liczeniu tabeli ([frontend/src/core/standings.ts](frontend/src/core/standings.ts)):

```ts
const initial = Object.fromEntries(teams.map((team) => [team.id, emptyStanding(team)]));
const rows = matches.flatMap(toResults).reduce(applyResult, initial);
return Object.values(rows).toSorted(compareStandings);
```

- `map`: każda drużyna dostaje pusty wiersz, żeby drużyny bez meczów też były w tabeli.
- `flatMap`: każdy mecz zamienia się na dwa wpisy, jeden z punktu widzenia gospodarza i jeden gościa (bramki zdobyte i stracone).
- `reduce`: wpisy są doliczane do wierszy drużyn. Każdy krok tworzy nowy obiekt.
- `toSorted` zamiast `sort`, bo `sort` zmienia tablicę w miejscu.

Kolejność w tabeli: punkty, różnica bramek, bramki zdobyte, nazwa. Kryteria są listą funkcji porównujących, a `reduce` bierze pierwsze, które daje wynik różny od zera (w skrócie, bez typów):

```ts
const tieBreakers = [
  descending((standing) => standing.points),
  descending(goalDifference),
  descending((standing) => standing.goalsFor),
  (first, second) => first.teamName.localeCompare(second.teamName, "pl"),
];

const compareStandings = (first, second) =>
  tieBreakers.reduce((result, compare) => (result !== 0 ? result : compare(first, second)), 0);
```

Inne miejsca:

- `filter`: usuwanie drużyny i meczu (backend `core/league.ts` i reducer we frontendzie).
- `map`: podmiana meczu po edycji wyniku.
- `some`: czy nazwa jest zajęta, czy drużyna ma mecze, czy para już grała.
- `reduce`: implementacja `traverse` w `either.ts`.
- `toReversed`: lista meczów od najnowszego.

### Funkcje wyższego rzędu

- `descending(value)` dostaje funkcję zwracającą liczbę i tworzy z niej funkcję porównującą.
- `playsIn(teamId)` i `isSamePairing(newMatch)` w backendzie zwracają predykaty, które trafiają prosto do `some`.
- `applyChange` w `shell/app.ts` obsługuje wynik każdej operacji przez `fold`, więc każda trasa to jedna linijka.

### Niemutowalność

Wszystkie typy mają pola `readonly`, a tablice są `readonly T[]`. Nowy stan zawsze powstaje przez spread, np. `{ ...league, matches: [...league.matches, match] }`. Nic nie jest zmieniane w miejscu.

Jedyna zmienna, która się zmienia w backendzie, to `let league` w [league-store.ts](backend/src/shell/league-store.ts). To stan serwera w pamięci i jest celowo w shellu. `replace` najpierw zapisuje plik, a dopiero potem podmienia stan. Jeśli zapis się nie uda, pamięć i plik dalej się zgadzają.

## Stan frontendu: reducer i efekty

Stan całej aplikacji jest w jednym `useReducer`. Reducer ([frontend/src/core/reducer.ts](frontend/src/core/reducer.ts)) to czysta funkcja `(state, action) => state` i nie wywołuje `fetch`. Kiedy trzeba coś wysłać na serwer, zapisuje w stanie opis tego, co ma się stać:

```ts
pending: just({ kind: "addMatch", homeTeamId, awayTeamId, score });
```

Wysłaniem zajmuje się `useEffect` w [frontend/src/shell/use-league.ts](frontend/src/shell/use-league.ts):

1. `requestFor(command)` zamienia komendę na opis żądania: metodę, adres i body. To czysta funkcja w `core/requests.ts`.
2. `send(request)` wykonuje `fetch`. To jedyny efekt uboczny w tym procesie.
3. `actionAfter(command, response)` zamienia odpowiedź na akcję, np. `matchAdded` albo `commandFailed`. To też czysta funkcja.
4. Akcja trafia do reducera, który aktualizuje dane i czyści `pending`.

Pierwsze wczytanie danych działa tak samo, bo stan początkowy ma `pending: just({ kind: "load" })`. Dopóki jakaś komenda czeka, reducer ignoruje kolejne, a przyciski są wyłączone. Dzięki temu dwa żądania nie mogą się wyminąć.

## Reguły ligi

- Zwycięstwo daje 3 punkty, remis 1, porażka 0.
- Wynik wpisuje się jako `gospodarze:goście`, np. `2:1`, od 0 do 99 bramek.
- Para gospodarz–gość gra ze sobą tylko raz. Rewanż na boisku drugiej drużyny to osobny mecz.
- Drużyna nie może grać sama ze sobą.
- Nazwy drużyn mogą mieć do 40 znaków i muszą być unikalne bez względu na wielkość liter.
- Drużynę można usunąć tylko wtedy, gdy nie ma meczów.

## API

Wszystkie adresy są dostępne przez nginx pod `http://localhost:8080`.

| Metoda | Adres              | Body                                                           | Odpowiedź       |
| ------ | ------------------ | -------------------------------------------------------------- | --------------- |
| GET    | `/api/league`      |                                                                | drużyny i mecze |
| GET    | `/api/teams`       |                                                                | lista drużyn    |
| POST   | `/api/teams`       | `{ "name": "Lech Poznań" }`                                    | 201, 400, 409   |
| DELETE | `/api/teams/:id`   |                                                                | 200, 404, 409   |
| GET    | `/api/matches`     |                                                                | lista meczów    |
| POST   | `/api/matches`     | `{ "homeTeamId": "...", "awayTeamId": "...", "score": "2:1" }` | 201, 400, 409   |
| PATCH  | `/api/matches/:id` | `{ "score": "3:3" }`                                           | 200, 400, 404   |
| DELETE | `/api/matches/:id` |                                                                | 200, 404        |

Błędy mają postać `{ "error": "opis po polsku" }`.
