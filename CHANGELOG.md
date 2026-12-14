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
