# Decision log — Mini-shop (Task 3)

## 2026-12-22 — State library choice

- **Did:** Planned the task across the available time (decisions today; store + cart + persistence; flyout + theme + unit tests; E2E + deploy + PR). No code yet.
- **Options considered:** Redux Toolkit vs Zustand. Criteria: structure vs boilerplate, selective subscriptions (partial updates), immutability model, persistence middleware/tooling, store testing and reset between tests; noted the pairing with Task 4 (Redux → RTK Query, Zustand → TanStack Query). Reading: `docs/state-management.md` → Theory, Questions to weigh.
- **Decision & justification:** Redux Toolkit — Zustand is simpler and would be enough for a mini-shop, but RTK is more useful to learn in the scope of the course.
- **Concepts explained:** —
- **TODO:** Decide store shape / slices next.

## 2026-12-22 — Cart slice shape

- **Did:** Installed `@reduxjs/toolkit` and `react-redux`; started `src/store/` (`cartSlice.ts`, `store.ts`, `hooks.ts`). Cart state is `items: Record<number, number>` (product id → quantity) with actions `add`, `remove`, `setQuantity`, `clear` (the last two still to be filled in).
- **Options considered:** Cart item as `id + quantity` vs a copy of the product; array vs object keyed by id; derived totals via selectors vs stored. Reading: `docs/state-management.md` → Redux Toolkit Resources (`createSlice`, Normalizing State Shape).
- **Decision & justification:** Store only id + quantity — "the rest is already in the product list, a copy can go stale". Keyed by id (object, not array) — "to find an item directly, without searching the array".
- **Concepts explained:** Counter example (not task code): `createSlice` generates actions, Immer allows "mutating" syntax inside reducers, `configureStore` keys define state paths, `useSelector` re-renders only when the selector result changes (`===`). Student correctly explained that a component selecting `items[5]` doesn't re-render when item 3 is added.
- **TODO:** Justification for the cart shape; whether products live in the store (deferred until the product list step); router and persistence decisions deferred until their steps.

## 2026-12-22 — Cart reducers: setQuantity and clear

- **Did:** Student implemented `setQuantity` (removes the item when quantity ≤ 0, otherwise sets it) and `clear`. First version of `clear` assigned `[]` to the `Record` — type-checked because arrays have numeric keys, but the wrong shape; fixed to `clear: () => initialState`.
- **Options considered:** In an Immer reducer, mutate the draft vs return a new value (not both).
- **Decision & justification:** Reuse `initialState` so the empty cart is defined in one place.
- **Concepts explained:** Why TypeScript accepted `[]` for `Record<number, number>`; returning a value from a `createSlice` reducer; `makeStore` as a fresh store per test; `pnpm format` checks, `pnpm format:fix` fixes.
- **TODO:** `pnpm format:fix` for `hooks.ts`; connect the cart to the UI.

## 2026-12-22 — Cart count selector and CartBadge

- **Did:** Student added `selectCartCount` (sum of quantities via `reduce`) next to the slice, a `CartBadge` component reading it with `useAppSelector`, and temporary "add item" buttons in `App.tsx`. Review found: both buttons dispatch `add(1)`, stray `;` rendered as JSX text, and the App smoke test fails because `App` is rendered without a `<Provider>`.
- **Options considered:** Selectors next to the slice vs inline in components.
- **Decision & justification:** Next to the slice — "it can be reused, so the logic lives there". Student explained that `CartBadge` doesn't re-render when `setQuantity` keeps the total unchanged, because a component only reacts to what its selector returns.
- **Concepts explained:** A selector still runs on every dispatch; only the re-render is skipped. Selectors returning new arrays/objects defeat `===` (memoization with `createSelector` to come at the flyout step).
- **TODO:** Fix the second button's id, remove stray `;`, make the App test render inside a Provider (using `makeStore`).

## 2026-12-22 — Review fixes: buttons and App test

- **Did:** Student fixed the second button to dispatch `add(2)`, removed the stray `;` from JSX, converted `App` to an arrow function, and wrapped the App smoke test in `<Provider store={makeStore()}>`. Typecheck, lint, format and tests are green.
- **Options considered:** —
- **Decision & justification:** —
- **Concepts explained:** Why a component that uses `useSelector` needs a Provider in tests as well as in `main.tsx`.
- **TODO:** Merge duplicate imports in `App.tsx`; move `CartBadge` to its own file. Next session: decide whether products live in the store (`createAsyncThunk` vs fetching in a component). Router and persistence decisions are still open, to be decided at their steps.
