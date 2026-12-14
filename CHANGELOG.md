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
