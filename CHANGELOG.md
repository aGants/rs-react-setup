# Decision log — Weather Dashboard (Task 1)

## 2026-12-14 — Component & state sketch

- **Did:** Student planned the component tree and where state lives; no code yet.
- **Options considered:** Where each piece of state lives. Criterion: who reads it / who changes it → nearest common parent. Reading: docs/README.md → Error Boundary link (what boundaries don't catch).
- **Decision & justification:** Components: SearchBar (controlled input + units, sends `city, units` up via `onSearch`), WeatherCard (shows result, `onSave`), SavedLocations (list of `SavedLocation`, remove / refresh per item), ErrorBoundary (`hasError`), BuggyButton (`shouldThrow`). App owns the saved locations (synced with localStorage) and the current search: params, result, status, error. A `useEffect` in App runs geocode → fetchWeather and moves the search status loading → success/error. API functions throw errors with readable text; the effect catches them and stores the text (search error in App, saved-city error in that item's `error`); WeatherCard and the list item display it; AbortError is not shown and nothing goes to the console. BuggyButton sets `shouldThrow` on click and throws during render, "because the boundary doesn't catch errors from event handlers"; ErrorBoundary shows the fallback and logs in `componentDidCatch`.
- **Concepts explained:** Lifting state to the nearest common parent; Error Boundaries catch render/lifecycle errors, not event-handler or async errors.
- **TODO:** Student wrote "via dispatch", which assumes useReducer: that choice is not justified yet (next step). Where the per-item refetch effect lives is still open. Custom-hook boundary, test strategy, useEffect cleanup details: Unresolved (not reached yet).

## 2026-12-14 — Saved-locations state: useState vs useReducer

- **Did:** Decision only; no code yet.
- **Options considered:** `useState` vs `useReducer` for the saved list + per-item fetch lifecycle. Criteria: consistency of add / remove / refetch as the list changes; where `idle → loading → success/error` is expressed; testing the update logic in isolation. Reading: docs/hooks.md → Basic Hooks / Advanced Hooks.
- **Decision & justification:** `useReducer` — "Each item has its own loading cycle and there are 5 kinds of changes; in a reducer all transitions are in one place and easy to test separately." Student's reasoning on the criteria: every action takes the current state and finds the item by id, so updates don't overwrite each other; if an item is removed while its request is in flight, `fetchSuccess` simply won't find it. Transitions: `fetchStart → loading`, `fetchSuccess → success + weather`, `fetchError → error + message`; components only dispatch, never set status themselves. The reducer is a pure function, tested without rendering: initial list + action → check the returned state.
- **Concepts explained:** —
- **TODO:** Where the per-item refetch effect lives and how double-clicking "refresh" avoids duplicate requests — not answered yet.

## 2026-12-14 — Locations reducer implemented

- **Did:** Student wrote `src/state/locationsReducer.ts` (commit c3c5bfa): a `LocationsAction` discriminated union (`add`, `remove`, `fetchStart`, `fetchSuccess`, `fetchError`) and a pure `locationsReducer` over `SavedLocation[]`. Also extracted the `Weather` type in `src/types.ts`. `pnpm lint`, `tsc --noEmit`, and `oxfmt --check` pass.
- **Options considered:** Implements the `useReducer` decision above; no new options.
- **Decision & justification:** Follows the logged `useReducer` decision. Matches the planned transitions: `fetchStart → loading` (clears `error`), `fetchSuccess → success + weather`, `fetchError → error + message`; unknown ids are left untouched.
- **Concepts explained:** —
- **TODO:** Review questions are open: duplicate `add` for the same city; `fetchSuccess` relying on `fetchStart` to clear `error`; what flags a forgotten case when a new action is added. Reducer unit tests are not written yet; the testing strategy is still Unresolved (not reached). The `typescript/ban-ts-comment` lint rule was discussed but not added, and the student hasn't given a justification yet. Where the per-item refetch effect lives is still open.

## 2026-12-14 — Lint rule for ts-comments

- **Did:** Decision only; the student will add the rule to `.oxlintrc.json` herself.
- **Options considered:** Add `typescript/ban-ts-comment` to Oxlint, or rely on a manual agreement not to use `@ts-ignore`. Points to weigh: the rule also covers `@ts-expect-error` and `@ts-nocheck` by default; severity `warn` vs `error`. Reading: Oxlint docs for `typescript/ban-ts-comment`.
- **Decision & justification:** Add `typescript/ban-ts-comment` at `warn` level: "all agreements should be written down."
- **Concepts explained:** Where rules go in `.oxlintrc.json` (`"rules"` object); how to check that a rule works (temporary `// @ts-ignore` + `pnpm lint`).
- **TODO:** Rule not added yet. The optional reducer review questions from the previous entry were skipped by the student's choice.

## 2026-12-14 — Per-item refetch effect placement

- **Did:** Decision only; no code yet.
- **Options considered:** Effect in `App`, in `SavedLocations`, in each list item, or in a custom hook. Criteria: who holds `dispatch` / prop drilling; cancelling the request when the item is removed or unmounted; preventing a duplicate request on a double click (status check vs `AbortController`); testability. Reading: docs/hooks.md → Basic Hooks (`useEffect`, cleanup), Custom Hooks.
- **Decision & justification:** Effect in each list item — "requests for different cities don't interfere with each other, removing an item cancels its request in cleanup, and a double click on Refresh doesn't start a second request: the effect only fires on the transition to `loading`, and the button is disabled while loading."
- **Concepts explained:** —
- **TODO:** Custom-hook boundary and test strategy are still Unresolved (not reached).

## 2026-12-14 — Open-Meteo API client

- **Did:** Student wrote `src/api/weather.ts` (commit f5b9b40): `geocode(city, signal?)` → `Place` and `fetchWeather(lat, lon, units, signal?)` → `Weather`. Both accept an `AbortSignal`, throw readable errors (`SERVICE_ERROR` on non-OK responses, `City "…" not found.`), and type the raw responses explicitly. Imperial units are requested via `temperature_unit=fahrenheit`. Lint, `tsc --noEmit`, and format pass for this file.
- **Options considered:** Follows the component-sketch decision ("API functions throw errors with readable text; the effect catches them"). Open-Meteo is the API suggested in docs/TASK.md.
- **Decision & justification:** Implements the logged error-handling plan; no new design choice.
- **Concepts explained:** —
- **TODO:** In imperial mode, `Weather.tempC` will hold a Fahrenheit value; the student has not yet said how the field name and the value should line up. No tests or network mocking yet (testing strategy is still Unresolved).

## 2026-12-14 — useLocalStorage hook

- **Did:** Student wrote `src/hooks/useLocalStorage.ts` (commit 0b778e3): a generic `useState`-based hook that lazily reads and parses the stored value (falls back to `initialValue` on missing or invalid JSON) and writes it back in an effect on `[key, value]`.
- **Options considered:** The custom-hook boundary (extract into a hook vs keep inline; how persistence combines with the `useReducer` collection) was not discussed before this commit. Reading: docs/hooks.md → Custom Hooks.
- **Decision & justification:** Unresolved (not student's call yet): the code came before the decision discussion; the student is being asked for the choice and justification now.
- **Concepts explained:** —
- **TODO:** The hook returns a `useState` pair, while the saved list is managed by `useReducer`; how the two connect is open. The untracked `src/components/SearchBar/SearchBar.tsx` is empty and fails `pnpm lint` (`unicorn/no-empty-file`). The `ban-ts-comment` rule is still not in `.oxlintrc.json`.

## 2026-12-14 — Sprint planning before the deadline

- **Did:** Decision only. The student joined the course today; the deadline is 23:59 local time (planning started at 22:53). The student chose to submit whatever is finished by then.
- **Options considered:** Order of the remaining work (F2–F8, deploy) and whether to write tests. Criteria: points per minute, what is already decided or written, dependencies between features, the deploy and coverage penalties, what the student can defend at review. Reading: docs/TASK.md → Functional Requirements, Penalties.
- **Decision & justification:** Declined by student — no order set ("I'll go as it goes"). Tests (F8) skipped on purpose; no reason given beyond the time limit. Testing strategy: Declined by student.
- **Concepts explained:** —
- **TODO:** F8 not planned, so coverage will be below the thresholds. Deploy not yet decided.

## 2026-12-14 — useLocalStorage hook (custom-hook boundary)

- **Did:** Student wrote `src/hooks/useLocalStorage.ts`: a generic `useLocalStorage(key, initialValue)` that returns `[value, setValue]` like `useState`. It reads lazily with a `try/catch` fallback to `initialValue` and writes in a `useEffect`. Planned wiring: in `App`, `useReducer` takes its initial state from the hook, and a `useEffect` on `locations` writes the list back.
- **Options considered:** A generic `useLocalStorage` vs a domain wrapper (`useSavedLocations`) vs persistence inline in `App`. Criteria: reuse, testing in isolation, what the task asks for. Reading: docs/hooks.md → Custom Hooks.
- **Decision & justification:** Generic `useLocalStorage`: "the hook knows nothing about locations, so it can be reused (e.g. for units) and tested separately with `renderHook`; `useSavedLocations` would be an extra wrapper for one place, and the task asks for `useLocalStorage` directly." Student's own edge case: after a reload in the middle of a request, an item is restored with `status: 'loading'`; when it mounts, its effect sees `loading` and refetches, then the usual `fetchSuccess` / `fetchError` path runs.
- **Concepts explained:** —
- **TODO:** The review questions (why write in an effect rather than in the setter; what the user sees with broken JSON in storage) were skipped for time. Hook tests not planned (see the sprint entry).

## 2026-12-14 — SearchBar component

- **Did:** Student wrote `src/components/SearchBar/SearchBar.tsx` (commit 120e95b): a controlled `city` input and a `units` select (`metric` / `imperial`), both with `useState`; on submit it calls `preventDefault`, trims the input, ignores an empty value, and calls `onSearch(city, units)`. Together with commit 0b778e3 (`useLocalStorage`).
- **Options considered:** Implements the component plan from the first entry; no new options.
- **Decision & justification:** Follows the logged plan: SearchBar only holds the input state and passes `city, units` up through `onSearch`; the fetch lives in `App`.
- **Concepts explained:** `onSubmit` with `preventDefault()` is event handling, not direct DOM manipulation.
- **TODO:** `e.target.value as Units` is a cast: be ready to explain why it is safe here (the options only offer the two values). Search-effect cleanup (Paris → London race) not answered yet.

## 2026-12-14 — Search effect in App: trigger and cleanup

- **Did:** Decision only; no code yet.
- **Options considered:** What the search effect depends on and how stale responses are dropped. Criteria: re-running on every submit (including the same city); no stale result after a fast second search; no state updates after unmount. Reading: docs/hooks.md → Basic Hooks (`useEffect`, cleanup).
- **Decision & justification:** The effect depends on a `query` object in state: "each submit stores a new object, so even for the same city the reference is new and the effect re-runs." Cleanup: "on a new query the old effect's cleanup runs first and aborts the Paris request; I ignore `AbortError` in `catch`, so Paris never reaches state."
- **Concepts explained:** —
- **TODO:** Check `signal.aborted` before setting state too: a response that has already resolved is not rejected by `abort()`.

## 2026-12-14 — Search wired into App (useWeatherSearch + WeatherCard)

- **Did:** Commit a8e6f96. The student moved the search effect from `App` into a custom hook `src/hooks/useWeatherSearch.ts`: `query` state, an effect on `[query]` with an `AbortController` (cleanup aborts), a `signal.aborted` check before setting state in both the success and the error path, and `getErrorMessage` (a `TypeError` becomes a network message). `WeatherCard` renders idle / loading (`<output>`) / error (`role="alert"`) / result with a Save button. `App` keeps the saved list in `useReducer` (initial value from `useLocalStorage`; an effect writes `locations` back), and `handleSave` dispatches `add` with `status: 'success'`. `pnpm lint` and `tsc` pass.
- **Options considered:** Earlier plan: the search effect lives in `App`. Implemented: extracted into a custom hook. The options and criteria for this change were not discussed before the code was written.
- **Decision & justification:** Extract into `useWeatherSearch` (justification given after the code was written): "search is separate logic, and in a hook it can be tested on its own; App should keep only the markup. Also, with the search inside, App got very long."
- **Concepts explained:** —
- **TODO:** `useWeatherSearch` imports the `SearchResult` type from a component (hook → component dependency). A double Save adds the same city twice (open reducer question from earlier).

## 2026-12-14 — Testing strategy (revisited)

- **Did:** Decision only. The student changed the earlier sprint decision to skip tests: the deadline turned out to be 2026-12-15 00:58, not 23:59. Commit 5512b9f (not discussed beforehand) added the `@/*` path alias via `tsconfig.json` `paths` and `vite-tsconfig-paths`.
- **Options considered:** What to test first (reducer, `useLocalStorage`, `SearchBar`, `WeatherCard`, `useWeatherSearch` / `App`) and how to keep the network out (`vi.mock` of the API module, `vi.spyOn` / stub of `fetch`, MSW). Criteria: coverage per test, setup time, user-visible behavior vs implementation detail. Reading: docs/README.md → Vitest / RTL links.
- **Decision & justification:** Order: reducer → `useLocalStorage` → API → search hook → components. "The reducer first: it is a pure function, tested without rendering or mocks, gives a lot of coverage in a couple of minutes, and all the list logic rests on it." Network, by level: "in the API tests I replace global `fetch` with `vi.stubGlobal` to check that the functions build the URL and parse the response and errors correctly; in the hook and App tests I mock the whole API module with `vi.mock` — they don't care how `fetch` works, only what the API returned. I skipped MSW: for two endpoints it is extra setup."
- **Concepts explained:** —
- **TODO:** Path alias: no reason given yet. Coverage bar: ≥80% statements.

## 2026-12-14 — Reducer: ignore duplicate `add`

- **Did:** The student changed `add` in `src/state/locationsReducer.ts`: if a location with the same `latitude`, `longitude` and `units` is already saved, the state is returned unchanged.
- **Options considered:** Closes the open review question "duplicate `add` for the same city". The duplicate key is either the place alone or the place plus units.
- **Decision & justification:** Place + units: "per the task, units are stored per location and chosen at search time, so Paris in °C and Paris in °F are two different saved entries with different temperatures. A duplicate is when both the city and the units match; then there's no point adding it a second time."
- **Concepts explained:** —
- **TODO:** Cover the duplicate case in the reducer tests.

## 2026-12-14 — Reducer tests

- **Did:** Student wrote `src/state/locationsReducer.test.ts` (9 tests) and shared fixtures in `src/test/fixtures.ts`. Covered: add, duplicate add ignored, same city with other units added, remove, `fetchStart` → loading and clears the old error, `fetchSuccess`, `fetchError`, unknown id ignored, previous state not mutated. Reducer coverage: 100% statements, 87.5% branches. Overall: 49.57% statements (first run).
- **Options considered:** Follows the testing-strategy entry (reducer first, no rendering or mocks).
- **Decision & justification:** Follows the logged strategy.
- **Concepts explained:** —
- **TODO:** Oxlint warns `max-lines-per-function` (57 > 50) for the `describe` callback. Next per the strategy: `useLocalStorage`, then the API.

## 2026-12-14 — useLocalStorage tests

- **Did:** Student wrote `src/hooks/useLocalStorage.test.ts` (4 tests, `renderHook` + `act`, `localStorage.clear()` in `beforeEach`): initial value when storage is empty, reading an existing value, writing after `setValue`, falling back to the initial value on broken JSON. 14/14 tests pass; overall statements 50.42%.
- **Options considered:** Follows the testing-strategy entry (the hook tested on its own with `renderHook`).
- **Decision & justification:** Follows the logged strategy.
- **Concepts explained:** —
- **TODO:** Next per the strategy: the API with `vi.stubGlobal('fetch', …)`.

## 2026-12-14 — API tests

- **Did:** Student wrote `src/api/weather.test.ts` (6 tests): a `mockFetch` helper using `vi.stubGlobal('fetch', …)`, and `vi.unstubAllGlobals()` in `afterEach`. `geocode`: first result mapped to `Place`, readable "City not found" error, service error on `!ok`. `fetchWeather`: response mapped to `Weather`, `temperature_unit=fahrenheit` in the URL for imperial, service error on `!ok`. 20/20 tests pass; overall statements 64.95%, branches 54.16%, functions 66.66%, lines 68%.
- **Options considered:** Follows the testing-strategy entry (API tested against a stubbed global `fetch`).
- **Decision & justification:** Follows the logged strategy.
- **Concepts explained:** —
- **TODO:** No metric-case assertion (that `fahrenheit` is absent). Oxlint `max-lines-per-function` warning in this file too. Statements still below 80%: `useWeatherSearch`, `SearchBar`, `WeatherCard` remain.

## 2026-12-15 — Note: task spec updated upstream

- **Did:** Compared the local `docs/TASK.md` with the current upstream spec (rolling-scopes-school/tasks, commits #2044 and #2047, 2026-12-13/14). Upstream removed the "≥80% statement coverage" line from Feature 8 and the coverage penalties. Feature 8 still requires Vitest + RTL tests for components, the custom hook, and the reducer, with all external calls mocked. The repo's `vite.config.ts` thresholds (statements 80) and the CI step `pnpm coverage` are unchanged, so CI fails while statements stay below 80% (currently 64.95%).
- **Options considered:** —
- **Decision & justification:** Unresolved (not student's call) — just found; how to handle the local thresholds is the student's next decision.
- **Concepts explained:** —
- **TODO:** Component tests (`SearchBar`, `WeatherCard`) are still missing, and Feature 8 names them explicitly.

## 2026-12-15 — useWeatherSearch tests

- **Did:** Student wrote `src/hooks/useWeatherSearch.test.ts` (5 tests, commit 35c57a2): `vi.mock('../api/weather')` with `vi.mocked(...).mockResolvedValue`, `renderHook` + `act` + `waitFor`. Covered: idle at start; `loading → success`, the result stored with the chosen units, `fetchWeather` called with an `AbortSignal`; an API error message surfaced; a `TypeError` turned into a readable network message; the previous request's signal aborted on a new search. Hook coverage: 94.44% statements. Overall (excluding the still-empty `SearchBar.test.tsx`): statements 84.61%, branches 68.75%, functions 81.48%, lines 87% — the repo's thresholds now pass.
- **Options considered:** Follows the testing-strategy entry (module-level `vi.mock` for the hook).
- **Decision & justification:** Follows the logged strategy.
- **Concepts explained:** —
- **TODO:** Commit 35c57a2 has the same message as 77408b3 ("test: add weather api tests") but contains the hook tests. Component tests (`SearchBar`, `WeatherCard`) still missing. Oxlint `max-lines-per-function` warnings in three test files.

## 2026-12-15 — SearchBar tests

- **Did:** Student wrote `src/components/SearchBar/SearchBar.test.tsx` (3 tests, RTL + `userEvent`, role-based queries): calls `onSearch` with the trimmed city and the selected units; submits on Enter with the default `metric`; no call on empty input. Overall: 28/28 tests, statements 90.59%, branches 72.91%, functions 92.59%, lines 93%. The 35c57a2 message was fixed with `--amend` (now acea664). Coverage thresholds in `vite.config.ts` left unchanged.
- **Options considered:** Follows the testing-strategy entry (user-visible behavior via RTL + `userEvent`).
- **Decision & justification:** Follows the logged strategy.
- **Concepts explained:** —
- **TODO:** `WeatherCard` tests. Features not started: F4 saved list UI, F6 per-item refetch effect, F7 Error Boundary; deploy and PR.

## 2026-12-15 — WeatherCard tests

- **Did:** Student wrote `src/components/WeatherCard/WeatherCard.test.tsx` (6 tests): idle hint; loading via `role="status"` (`<output>`); error via `role="alert"`; result heading and temperature in the chosen units (`15°F`); `onSave` called with the result on click; nothing rendered for `success` without a result. Overall: 34/34 tests, statements 97.43%, branches 91.66%, functions 96.29%, lines 98%; `tsc` clean.
- **Options considered:** Follows the testing-strategy entry (render states through props, assert user-visible output).
- **Decision & justification:** Follows the logged strategy.
- **Concepts explained:** `<output>` has the implicit ARIA role `status`, which is why `getByRole('status')` finds it.
- **TODO:** F4 saved list UI, F6 per-item refetch effect, F7 Error Boundary; deploy and PR.

## 2026-12-15 — Basic styles and deploy to Vercel

- **Did:** The student added `src/App.css` (plain CSS: centered column, flex search bar, card for results) imported in `App.tsx`, and deployed to Vercel: https://rs-react-setup-ten.vercel.app/. Checked in a clean browser with no Vercel login: searching "Barcelona" shows "Barcelona, Spain 8°C" with a Save button; an unknown city shows `City "Qwertyzzz" not found.`; no console errors after the latest deploy loaded (an earlier load hit a 404 on an old asset hash while the new deploy was going live).
- **Options considered:** Netlify (drop `dist`), Vercel (import the GitHub repo), GitHub Pages (needs `base` in `vite.config.ts`). Criteria: steps to a live link, config changes needed, existing account. Pitfalls covered: Node ≥24 from `engines`; preview deployments are behind Vercel login by default.
- **Decision & justification:** Vercel — no reason given (chosen under time pressure). Remaining features dropped for time: "I won't make it, doing the deploy."
- **Concepts explained:** —
- **TODO:** PR into `functional-components` with the deploy link.

## 2026-12-15 — End of session: decision status

- **Did:** Reconciled the decision points against this log before submission.
- **Options considered:** —
- **Decision & justification:** `useState` vs `useReducer` — decided (`useReducer`, justified). Custom-hook boundary — decided (`useLocalStorage` generic; `useWeatherSearch` extracted, justified after the code). Testing strategy — first declined, then decided and justified. `useEffect` correctness — decided for search (query object trigger, abort in cleanup, `signal.aborted` check) and for the per-item refetch placement (effect in each list item); the per-item effect was never implemented. Error Boundary design — planned in the first entry; not implemented. Path alias (`@/*`) — no reason given. `typescript/ban-ts-comment` lint rule — decided (`warn`) but not added to `.oxlintrc.json`.
- **Concepts explained:** —
- **TODO:** Not done, dropped by the student for time: F4 saved-locations list UI (the reducer and save dispatch exist, the list is not rendered), F6 per-item refetch effect, F7 Error Boundary + test button. The student joined the course on the deadline day.

## 2026-12-15 — Lint warnings fixed before the PR

- **Did:** The student split the long test suites into top-level `describe` blocks to clear three Oxlint `max-lines-per-function` warnings: `weather.test.ts` (`geocode` / `fetchWeather`, `afterEach` at file level), `locationsReducer.test.ts` (add and remove / fetch actions), `useWeatherSearch.test.ts` (success / errors, `vi.mock` and `beforeEach` at file level). `pnpm lint`: 0 warnings, 0 errors; format clean; 34/34 tests; statements 97.43%.
- **Options considered:** Prompted by the course cross-check rules: CI lint must have no errors or warnings. Nested `describe` blocks would not help, because the rule counts the outer callback with everything inside it.
- **Decision & justification:** Fix the warnings before opening the PR (the student's choice).
- **Concepts explained:** `max-lines-per-function` counts nested functions inside the outer one; `beforeEach` / `afterEach` work at file level too.
- **TODO:** Open the PR into `functional-components` and submit the PR link for cross-check.

## 2026-12-15 — PR self-assessment

- **Did:** Filled the course PR template (task link, screenshot, deploy link, requirements and penalties from the current upstream spec).
- **Options considered:** Partial points for F4–F6, weighed by what a reviewer can verify on the deployed site and in the code.
- **Decision & justification:** Student's self-assessment: F1 5, F2 10, F3 15, F4 3/15, F5 5/10, F6 5/10, F7 0/15, F8 20 — total 63/100; no penalties marked.
- **Concepts explained:** —
- **TODO:** Push the lint-fix commit, open the PR into `functional-components`, submit the PR link for cross-check, do not merge.

## 2026-12-15 — PR opened

- **Did:** PR https://github.com/aGants/rs-react-setup/pull/1 ("Functional components") opened from `functional-components_aGants` into `functional-components`; the CI `check` job and the Vercel checks pass. The description follows the course template: task link, screenshot, deploy https://agants-functional-components.vercel.app/ (renamed from rs-react-setup-ten.vercel.app to match the course naming scheme), dates, self-assessment 63/100.
- **Options considered:** —
- **Decision & justification:** —
- **Concepts explained:** —
- **TODO:** Submit the PR link for cross-check in the RS School app; do not merge the PR.

## 2026-12-15 — Post-deadline work on the PR branch

- **Did:** Commits on `functional-components_aGants` from here on are made after the submission deadline (2026-12-15 00:58), to finish F4, F6 and F7.
- **Options considered:** —
- **Decision & justification:** Student's call to keep working on the PR branch.
- **Concepts explained:** —
- **TODO:** The redo branch's uncommitted `CHANGELOG.md` edit is kept in `git stash` ("redo: CHANGELOG date edits").

## 2026-12-15 — Temperature storage: requested units vs always °C

- **Did:** No code changes. The student raised the idea of storing °C only and converting to °F for display.
- **Options considered:** (1) fetch in the selected units and store as received (current code); (2) always fetch and store °C, convert on display; (3) store °C and treat `units` as a display setting only. Criteria: what `units` on a saved location means; the duplicate rule (same city in °C and °F); where the conversion lives and how it is tested; the cost of changing the API, reducer, `WeatherCard` and their tests; entries already in localStorage. Reading: docs/TASK.md → Feature 2 and the `SavedLocation` type.
- **Decision & justification:** Deferred by student — keep the current behaviour (option 1) and move on to the saved list; revisit later if there is time. Known inconsistency left open: for `imperial`, the value stored in `weather.tempC` is in °F.
- **Concepts explained:** —
- **TODO:** Revisit the storage decision; until then, the list displays `tempC` together with the item's `units`.

## 2026-12-15 — Saved list: how an item changes the reducer state

- **Did:** No code yet.
- **Options considered:** Pass `dispatch` down; pass callbacks (`dispatch` stays in `App`); put `dispatch` in Context. Criteria: how much the item knows about the reducer's action types; how a component test asserts a click; prop depth (`App → SavedLocations → item`, two levels); what breaks when an action's shape changes. The item needs four events: remove, fetch start, success, error. Explained on a non-task todo example. Reading: docs/hooks.md → `useReducer` (passing `dispatch` down via context).
- **Decision & justification:** Callbacks — "Context is too big for this. With `dispatch` the component knows about the reducer, so a change in the reducer means changing the component too; with callbacks it doesn't."
- **Concepts explained:** How each option reaches `dispatch` from a nested component; what the child knows in each; how the test mock differs (`vi.fn()` as `dispatch` vs as a callback vs a Provider wrapper).
- **TODO:** Callback names and arguments; what the item renders per status.

## 2026-12-15 — Saved list UI and per-item refetch (F4, F6)

- **Did:** Student wrote `SavedLocations` (list; renders "No saved locations yet." outside the `<ul>` when empty) and `SavedLocationItem` (name, temperature with `UNITS_LABELS[units]`, error with `role="alert"`, Refresh disabled while loading, Remove). The item's effect runs only when `status === 'loading'`: `fetchWeather` with an `AbortController`, cleanup aborts, the `catch` ignores aborted requests. List logic moved from `App` into a new hook `useSavedLocations` (`useReducer` + `useLocalStorage`, storage key `STORAGE_KEY` kept in this hook); the five handlers are wrapped in `useCallback`. Error text moved to `src/utils/getErrorMessage.ts` and is shared by search and list. `UNITS` / `UNITS_LABELS` in `types.ts` drive the `SearchBar` options and the unit symbols. `tsc`, `oxlint`, `oxfmt` pass; 34/34 tests pass.
- **Options considered:** Making callback references stable for the effect's dependency array: `useCallback` in `App`, dropping the callbacks from the dependencies, or another approach. Criteria: what React compares in dependencies (`Object.is`), what happens to an in-flight request when `App` re-renders. Reading: docs/hooks.md → `useEffect`, `useCallback`.
- **Decision & justification:** `useSavedLocations` hook with `useCallback` handlers — "App grew too big, so I moved the list logic into a hook"; `dispatch` from `useReducer` is stable, so the callbacks can have empty dependencies. This reverses the 2026-12-14 decision not to add a `useSavedLocations` wrapper.
- **Concepts explained:** An inline arrow is a new reference on every render even if it only calls the stable `dispatch`; a changed dependency runs the cleanup (abort) and restarts the request. `<ul>` may only contain `<li>`. A generic hook should not own a feature-specific key.
- **TODO:** Tests for `SavedLocationItem` (effect: loading → request → success / error, abort on remove), `SavedLocations` (empty state), `useSavedLocations`, `getErrorMessage`. F7 Error Boundary. Temperature storage decision is still deferred.

## 2026-12-15 — Tests for the saved list

- **Did:** No tests added. Commits 7f57be1 (refactor) and 9590e60 (saved list) are pushed; CI passes and coverage is 83.76% statements, 74.13% branches, 67.44% functions, 84.21% lines (down from 97% / 92% / 96% / 98%).
- **Options considered:** Testing the item's effect (mocked `fetchWeather`, loading → success / error, abort on unmount via the `signal`), the empty state of `SavedLocations`, `useSavedLocations`, `getErrorMessage`.
- **Decision & justification:** Deferred by student — "no tests for now"; revisit after F7.
- **Concepts explained:** —
- **TODO:** Tests for `SavedLocationItem`, `SavedLocations`, `useSavedLocations`, `getErrorMessage`.

## 2026-12-15 — Error Boundary: placement and recovery (F7)

- **Did:** No code yet. Design from 2026-12-14 still applies (class with `hasError`, fallback, logging in `componentDidCatch`, `BuggyButton` sets `shouldThrow` and throws during render).
- **Options considered:** Placement — around the whole `App`, around one section, or around `BuggyButton` only; criterion: what stays on screen after the error. Recovery — page reload or a "Try again" button that resets `hasError`; criterion: what `shouldThrow` is after the children remount. Reading: docs/README.md → Error Boundary (react.dev, "Catching rendering errors with an error boundary").
- **Decision & justification:** Boundary around the search section, recovery with a "Try again" button — "if search crashes, the saved list and the header stay on screen, so the user doesn't lose the whole app; a boundary around all of `App` would leave an empty screen with an error, and one around the button alone protects nothing useful." `BuggyButton` goes inside the same boundary, under `SearchBar`, "so this boundary catches its error and it is visible that only search fails while the list stays alive."
- **Concepts explained:** What a boundary catches (render, effects, lifecycle of children) and what it does not (event handlers, async code, its own errors); why it must be a class; `getDerivedStateFromError` (pure, returns state, render phase) vs `componentDidCatch` (side effects / logging, commit phase, gets `componentStack`); children unmount on error and lose their state; React logs caught errors in dev and in tests (`console.error` spy).
- **TODO:** Implement `ErrorBoundary` and `BuggyButton`.

## 2026-12-15 — Error Boundary implemented (F7)

- **Did:** Student wrote `ErrorBoundary` (class; `getDerivedStateFromError` returns `{ hasError: true }`, `componentDidCatch` logs the error and `componentStack`, `handleReset` arrow field resets `hasError`; fallback `<div role="alert" className="error-fallback">` with "Something went wrong." and a "Try again" button) and `BuggyButton` (`useState` `shouldThrow`, click sets it, throws during render). In `App` the boundary wraps the search section, `WeatherCard` and `BuggyButton`; the saved list stays outside. `tsc`, `oxlint`, `oxfmt` pass; 34/34 tests pass.
- **Options considered:** Whether `WeatherCard` belongs inside the boundary.
- **Decision & justification:** `WeatherCard` inside — "the result is part of search; if search crashed, there is no point showing the old result separately. The saved list stays outside and keeps working."
- **Concepts explained:** After "Try again" the children remount, so `BuggyButton` starts with `shouldThrow = false` and does not crash again (student's answer). `useWeatherSearch` lives in `App`, outside the boundary, so its state survives and `WeatherCard` shows the last result again after the reset (student's answer).
- **TODO:** `type="button"` on "Try again"; check the flow in the browser; tests for the boundary (fallback, reset) and `BuggyButton`; the deferred tests for the saved list.

## 2026-12-15 — Temperature storage: decision revisited

- **Did:** No code changes; resolves the deferred "Temperature storage" decision from earlier today.
- **Options considered:** Same as before — store as fetched in the selected units, or always °C with conversion on display. Reading: docs/TASK.md → Feature 2, Feature 3, `SavedLocation`.
- **Decision & justification:** Keep storing the value as fetched (option 1) — "Feature 3 requires fetching in the selected units, and the field name `tempC` is fixed by the type in the task; the units are read from the `units` of the same location." So for `imperial`, `weather.tempC` holds °F by design, and every display reads `units` next to it.
- **Concepts explained:** —
- **TODO:** —

## 2026-12-15 — PR self-assessment updated

- **Did:** Self-assessment revised after F4, F6 and F7 were added (commits 9590e60, a13c9a1).
- **Options considered:** Each spec requirement compared with the code: F4–F7 all met; F8 — tests exist for the reducer, `useLocalStorage`, `useWeatherSearch`, the API, `SearchBar`, `WeatherCard`, but not for `SavedLocations`, `SavedLocationItem`, `useSavedLocations`, `ErrorBoundary`, `BuggyButton`; coverage 80.95% statements, 72.58% branches, 65.3% functions, 81.5% lines.
- **Decision & justification:** Student's self-assessment: full points for every feature — 100/100.
- **Concepts explained:** —
- **TODO:** Student chose to write the missing tests before claiming 20/20 for F8 (over lowering F8 or keeping 20/20 with a list of covered modules). Then update the PR description.

## 2026-12-15 — ErrorBoundary test plan

- **Did:** No code yet; test plan for `src/components/ErrorBoundary/ErrorBoundary.test.tsx`.
- **Options considered:** A throwing helper component in the test file vs the real `BuggyButton`. Criteria: what each proves (the boundary alone vs the button + boundary chain); whether `BuggyButton` then needs its own test; how to show recovery after "Try again" (children remount with the same props).
- **Decision & justification:** Real `BuggyButton` — "the test checks the chain as in the app: click → error during render → the boundary catches it; a custom bomb would test only the boundary. A separate `BuggyButton` test is then not needed, its behaviour is covered here." Scenarios: (1) no error — children render, no `alert`; (2) click the test button — `alert` with "Something went wrong", a "Try again" button, `console.error` called (mocked with `vi.spyOn` to keep test output clean); (3) "Try again" — the `alert` is gone and the test button is back, because `BuggyButton` remounts with `shouldThrow = false`.
- **Concepts explained:** A throwing test helper vs the real trigger; `vi.spyOn(console, 'error')` + `mockRestore`; children remount after a boundary reset.
- **TODO:** —

**Result:** `ErrorBoundary.test.tsx` written by the student — 3 tests pass. The first run failed (2 of 3) because the test looked for "Throw test error" while the button says "Show error"; the student changed the queries in the test.

## 2026-12-15 — SavedLocationItem tests; session stop

- **Did:** Student wrote `SavedLocationItem.test.tsx` (8 tests): name and temperature with units in `success`, error text with `role="alert"`, `onRefetch` / `onRemove` called with the id, Refresh disabled while loading, no fetch unless `loading`, `onFetchSuccess` on success, readable network error via `getErrorMessage`, abort on unmount without reporting an error (the mock rejects with `AbortError` on the signal's `abort` event). A `no-promise-executor-return` lint warning in the test was fixed by the student. A `renderItem` helper with spread variants of the `savedLocation` fixture; `vi.clearAllMocks()` in `beforeEach`. Totals: 45/45 tests; coverage 94.04% statements, 91.93% branches, 85.71% functions, 93.83% lines.
- **Options considered:** For the abort test — a never-resolving promise (proves only `signal.aborted`) vs a mock that rejects on abort (also proves the `aborted` guard in `catch`).
- **Decision & justification:** Mock that rejects on abort — so `onFetchError not called` actually tests the guard.
- **Concepts explained:** Call history leaks between tests without `clearAllMocks`; an assertion that cannot fail proves nothing; checking a test by temporarily removing the guarded line.
- **TODO:** Tests for `SavedLocations` (empty state) and `useSavedLocations` — Deferred by student ("that's all for now"). Commit and push the two test files and the log; update the PR description (F8 line, screenshot, optional post-deadline note).

## 2026-12-15 — SavedLocations and useSavedLocations tests

- **Did:** Student wrote `SavedLocation.test.tsx` (3 tests: empty state without a list, one item per location, handlers passed through to items) and `useSavedLocations.test.ts` (6 tests: initial list from storage, `add` saves to storage, `remove`, `loading → success`, `fetchError` stores the text, handlers keep the same reference after `rerender`); `localStorage.clear()` in `beforeEach`. Totals: 54/54 tests; coverage 98.21% statements, 93.54% branches, 97.95% functions, 98.63% lines.
- **Options considered:** F8 self-assessment with two untested modules: write the two tests, keep 20/20 with an honest list, or lower F8.
- **Decision & justification:** Write the tests, so every component and custom hook has one before claiming 20/20.
- **Concepts explained:** The stability test checks the `useCallback` decision directly: the same reference after a re-render.
- **TODO:** Commit and push; update the PR description.
