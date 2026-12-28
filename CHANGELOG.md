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

## 2026-12-23 — CartBadge in its own file, `@/` alias

- **Did:** Student moved `CartBadge` to `src/components/CartBadge/CartBadge.tsx`. The first try copied the component and left the old one in `App.tsx`, so the new file wasn't used even though the checks were green; fixed by removing the copy and importing the new file. Merged duplicate imports in `App.tsx`. Added the `@/*` → `./src/*` alias in `tsconfig.json` `paths` and turned on `resolve.tsconfigPaths` in `vite.config.ts`; all imports in `App.tsx` now use `@/`. Lint, format, tests and build are green.
- **Options considered:** Folder layout: flat `components/X.tsx` vs a folder per component vs folders by feature (the store already sits in its own folder, so the project is grouped by layer). Export style: named vs default (who picks the name at import, rename and search in the IDE, several exports from one file, `React.lazy` expects a default).
- **Decision & justification:** A folder per component (chosen, no reason given). Default export — Declined by student: first justified named export ("so the name is the same everywhere"), the code ended up as default, then chose to keep default without a new reason. Justification still owed.
- **Concepts explained:** Vite 8 reads `paths` from tsconfig itself, so the alias is defined in one place and Vitest picks it up through the Vite config; TS 7 has no `baseUrl`. Moving a component vs copying it: green checks don't prove the new file is used.
- **TODO:** Use one export style for all new components. Next: decide whether products live in the store.

## 2026-12-23 — Products live in the store

- **Did:** Decision only, no code yet.
- **Options considered:** A `products` slice with loading through `createAsyncThunk` (loading/error status in the store) vs fetching in a component (`useEffect` + `useState` or a custom hook). Key question: where does the cart flyout get prices, given that the cart stores only `id → quantity`. Reading: `docs/state-management.md` → `createAsyncThunk`, Questions to weigh.
- **Decision & justification:** Store (option A) — "the flyout gets prices from the store; with B I'd have to pass props down and end up with prop drilling".
- **Concepts explained:** —
- **TODO:** Product type and products state shape; data source (FakeStore API vs local `products.json`).

## 2026-12-23 — Products data source and first draft of productsSlice

- **Did:** Student drafted `src/store/productsSlice.ts`: `Product` type (`id`, `title`, `price`, `image`), state `{ items: Product[], status, error }`, an empty slice and `selectProduct`. Review found: `status: 'idle'` and `error: null` are literal types that allow only one value; `selectProduct` reads `state.cart.items` instead of products; the slice isn't added to the store yet; the unused `PayloadAction` import breaks `pnpm build` and `pnpm lint`.
- **Options considered:** FakeStore API vs a local `products.json`. Criteria: whether real network loading (loading/error states to show and test) is needed, and how to swap the data in unit and E2E tests.
- **Decision & justification:** Local `products.json` — "I don't have much time for the task; if I have time left I'll switch to FakeStore API".
- **Concepts explained:** —
- **TODO:** How `products.json` gets loaded (static import vs fetch from `public/`), which decides whether `status`/`error` and `createAsyncThunk` are needed; array vs keyed by id for products; fix the selector and register the slice in the store.

## 2026-12-23 — productsSlice: static import, array of products

- **Did:** Student put `products.json` in `src/data/` (6 products), imports it statically into `productsSlice.ts` as `initialState`, and removed `status`/`error`. Renamed the selector to `selectProducts` (it reads `state.products.items`), registered the slice in `makeStore`, and removed the unused import. Build, lint, format and tests are green.
- **Options considered:** Static `import` of the JSON vs `fetch('/products.json')` from `public/` (only a real request can be loading or fail, so only that needs `status`/`error`/`createAsyncThunk`; which one is closer to a later move to FakeStore). Products as an array vs an object keyed by id (the list needs order; the flyout looks up prices by id).
- **Decision & justification:** Static import — "simpler, the data is there right away". Array — "for the order in the list".
- **Concepts explained:** Literal types (`'idle'`, `null`) allow only one value; TypeScript checks the JSON against `Product` through `initialState`.
- **TODO:** Next session: `ProductList` / `ProductCard` with add / remove / change quantity, replacing the temporary buttons in `App.tsx`. At the flyout step: how to get prices by id from the array (lookup cost, a memoized selector). Still open, to be decided at their steps: router, theme in Context vs store (written rationale), cart persistence approach, unit testing strategy, E2E scope and structure — Unresolved (not student's call), not reached this session.

## 2026-12-24 — ProductList and ProductCard with cart buttons

- **Did:** Student added `ProductList` (reads `selectProducts`, renders a `<ul>` with `key={item.id}`) and `ProductCard` (image, title, price, buttons −, +, Delete with `aria-label`s that include the product title; − and Delete are disabled at 0). Added `selectItemQuantity(state, id)` next to the cart slice, and each card calls it with its own id. Added a `ProductCardProps` type, `src/index.css` imported in `main.tsx`, and removed the temporary buttons from `App.tsx`. A stray `ProductCardProps` left in `productsSlice.ts` broke the build and was removed. Build, lint, format and tests are green.
- **Options considered:** How a card learns its quantity: (A) each `ProductCard` selects its own quantity by id vs (B) `ProductList` reads the whole cart and passes the quantity as a prop. Criterion: what re-renders when one product's quantity changes (partial updates, Feature 3). Image `alt`: product title vs empty (decorative).
- **Decision & justification:** Option A — "card 5 doesn't re-render because its number didn't change and its parent didn't change; if the list read the whole cart, the list would change and all its children would re-render". Empty `alt` — "with `alt={product.title}` a screen reader would read the title twice in a row".
- **Concepts explained:** A selector that takes an argument (`(state, id)`) wrapped in an inline function for `useAppSelector`. In option B the children re-render because their parent does; `React.memo` could skip cards whose props didn't change, but the list itself would still re-render on every cart change.
- **TODO:** Commit. Next: cart summary / flyout (count + total, persists across navigation) — decide how to compute the total from the cart and the products array, and the router question.

## 2026-12-28 — Cart flyout: total selector

- **Did:** Student added `selectCartTotal` next to the cart slice (walks the products array and multiplies each price by `selectItemQuantity`), a `CartFlyout` component (sticky `<aside aria-label="Cart summary">` with `CartBadge` and the total) that replaces `CartBadge` in `App.tsx`, and flyout styles. Review found the flyout read `selectCartCount` as the total, so it showed the item count as dollars; the student fixed it. Lint, format, tests and build are green.
- **Options considered:** Compute the total by walking the products (quantity by id) vs walking the cart entries (price looked up by id in the array); what happens to an id that isn't in the catalog (e.g. after restoring from `localStorage`); a plain selector vs a memoized `createSelector`. Reading: `docs/state-management.md` → `createSelector`.
- **Decision & justification:** Walk the products — "no need to look up the price by id, and unknown ids don't break the total". Plain selector, no memoization — "it returns a number and is fast; if it returned an array, memoization would be needed".
- **Concepts explained:** A primitive result passes `===`, so the flyout doesn't re-render while the total stays the same; `createSelector` also skips the recalculation itself, which only matters for heavy computations or results that are new arrays or objects. Green checks didn't catch the wrong selector because the flyout has no test yet.
- **TODO:** Commit. Next: the router decision (what "persists across navigation" requires). Later: a unit test for `selectCartTotal` and the flyout.

## 2026-12-28 — Routing: React Router, Products and About pages

- **Did:** Student installed `react-router`, wrapped `App` in `BrowserRouter` in `main.tsx` and in `MemoryRouter` in the App test, added a `<nav aria-label="Main">` with `NavLink`s and two routes: `/` (`ProductList`) and `/about` (new `About` component). `CartFlyout` stays in the header outside `<Routes>`, so it isn't unmounted on navigation. Lint, format, tests and build are green. The code was written before the decision was logged; the justification was given afterwards.
- **Options considered:** React Router vs TanStack Router vs no router. Criteria: what "persists across navigation" (Feature 4) needs, setup cost vs what's already known from the Routing task, fit with the rest of the stack. Then browser vs hash history: who answers a direct request or a reload on `/about` (the host, not React). Reading: `docs/router.md`.
- **Decision & justification:** React Router — "quick and simple to set up, we've already done it all". `BrowserRouter` — "normal URLs without `#`; direct links and F5 are handled by the host, so Vercel needs a rewrite to `index.html`".
- **Concepts explained:** `MemoryRouter` in tests because there's no real address bar; a component outside `<Routes>` stays mounted across navigation, and the cart survives anyway because it lives in the store; on a static host a deep link is a request for a file that doesn't exist, hence the SPA fallback.
- **TODO:** Commit. At the deploy step: Vercel rewrite to `index.html`. Next: theme via Context (Feature 5) and the written context-vs-store rationale (Feature 6).

## 2026-12-28 — Theme via Context

- **Did:** Student added `src/context/ThemeContext.tsx`: `ThemeProvider` holds `theme: 'light' | 'dark'` in `useState` (starts as `'light'`), sets `data-theme` on `<html>` in a `useEffect`, and provides `{ theme, toggleTheme }`; the `useTheme()` hook throws when there is no provider. Added `ThemeToggle` in the header, dark-theme CSS variables under `:root[data-theme='dark']` (with `color-scheme: dark`), and wrapped `App` in `ThemeProvider` in `main.tsx` and in the App test. Moved `ProductList` out of the About page folder to `src/pages/ProductList/`.
- **Options considered:** Context value: `theme` only vs `theme` + `toggleTheme` in one context vs two separate contexts (who reads, who only toggles, who re-renders). Initial theme: always light vs `prefers-color-scheme` vs saved in `localStorage`. Applying the theme: attribute on `<html>` in `useEffect` vs a class on the app root (`body` background outside `#root`). Access: bare `useContext` vs a `useTheme()` hook that throws without a provider. Reading: `docs/context-api.md` → Understanding Context API.
- **Decision & justification:** One context — "only `ThemeToggle` reads it, and it needs both `theme` and `toggleTheme`". Light by default — "the task only requires a switch and time is limited; the downside is the choice isn't kept after a reload; next I'll add `localStorage` and `prefers-color-scheme`". `useTheme` — "keeps the provider check in one place: a clear error instead of crashing on `null`, and TypeScript knows the value is there". Attribute on `<html>`: chosen, not discussed separately.
- **Concepts explained:** The value object `{{ theme, toggleTheme }}` is new on every provider render, and the provider renders only when its state changes. A toggle label that changes ("Dark theme" / "Light theme") vs a constant label with `aria-pressed`: affects how E2E finds the button.
- **TODO:** `App.tsx` still imports `ProductList` from the old path, so tests and build fail. Toggle label: decide at the E2E step. Optional: save the theme to `localStorage` and read `prefers-color-scheme`. Next: Feature 6 written rationale.

## 2026-12-28 — Context-vs-store rationale (Feature 6)

- **Did:** Student wrote the rationale and put it in `README.md` → [Context vs store](./README.md#context-vs-store), right after the intro. This entry links to it instead of copying it, so there is one source of the text.
- **Options considered:** `README.md` vs `CHANGELOG.md` (both allowed by the task): who reads the text and where they would look for it. Content prompts: how often each value changes, how many components read it, what re-renders after "+" on one card with the cart in Context vs in the store, whether `React.memo` helps context consumers. Reading: `docs/context-api.md` → Understanding Context API.
- **Decision & justification:** README — placed first so a reviewer finds it before the setup instructions. Rationale in the student's words: theme rarely changes; the cart changes constantly; Context re-renders every consumer on any change, while the store lets each card subscribe to its own quantity; `React.memo` doesn't help because the context change arrives through `useContext`, not props.
- **Concepts explained:** `React.memo` compares props only, so it can't stop a re-render caused by `useContext`.
- **TODO:** Optional additions suggested and not yet made: that only `ThemeToggle` reads the theme and the rest of the page switches through CSS via `data-theme`; the store-side count (one card plus the flyout and badge re-render, not all six); `CartBadge` is missing from the Context list. Commit. Next: cart persistence to `localStorage` (Feature 7).

## 2026-12-28 — Cart persistence to localStorage (Feature 7)

- **Did:** Student added `src/store/cartStorage.ts`: `loadCart` parses the saved value as `unknown` and keeps only known product ids with positive integer quantities (anything else, or broken JSON, gives an empty cart); `saveCart` writes the cart and ignores storage errors. `makeStore(items = {})` takes the initial cart through `preloadedState`, so tests get an empty store by default; the app store is created with `loadCart()` and saves on `store.subscribe`. Review found `count` was implicitly `any` (`Object.entries` on `object`); the student typed the entries as `[string, unknown][]` and added a `typeof count === 'number'` check. Also added `vercel.json` with a rewrite to `index.html` (the SPA fallback from the routing step). Lint, format, tests and build are green.
- **Options considered:** `store.subscribe` in `store.ts` vs RTK listener middleware vs `redux-persist` vs a custom hook in a component. Criteria: whether the sync lives in the store layer or the UI, rehydration on load and fresh stores in tests, bad data in storage (unknown ids, garbage), cost in time and dependencies. Reading: `docs/state-management.md` → Redux Toolkit persistence.
- **Decision & justification:** `store.subscribe` — "everything else is overkill". Filtering unknown ids — "they don't break the total, but they break the badge: `{ "999": 3 }` would show Cart: 3 and Total: $0.00, and the item can't be removed because it has no card".
- **Concepts explained:** `Object.entries` on a value narrowed to `object` returns `any` values, which slips past `unknown`; synchronous rehydration means no empty-cart flash on load; `subscribe` fires on every dispatch, even when the cart didn't change.
- **TODO:** Commit. Open question: the validation imports `products.json` directly — what changes in `cartStorage` after a move to FakeStore API. Optional: skip the write when `items` is the same object. Next: unit testing strategy (Feature 8).

## 2026-12-28 — Theme saved in localStorage

- **Did:** Student added `loadTheme` to `ThemeContext.tsx`: a saved `'light'`/`'dark'` wins, otherwise `prefers-color-scheme` decides, and storage errors fall back to light; it's passed to `useState` as a lazy initializer. `toggleTheme` now saves the new theme. A follow-up commit moved the write out of the effect into `toggleTheme`.
- **Options considered:** Initial theme from storage vs system preference vs both (carried over from the theme step, where it was left as optional). Where to write: in the `useEffect` that sets `data-theme` vs only in the toggle handler.
- **Decision & justification:** Write in `toggleTheme` — "in the effect, the theme would be written right on load". So the system preference isn't frozen into storage before the user has made a choice.
- **Concepts explained:** —
- **TODO:** —

## 2026-12-28 — Unit testing strategy (Feature 8)

- **Did:** Student added a shared `renderApp({ url, items })` helper (`src/test/helper.tsx`: Redux `Provider` with `makeStore(items)`, `ThemeProvider`, `MemoryRouter`), and `vitest.setup.ts` clears `localStorage` and stubs `matchMedia` before each test. Tests: cart actions, selectors and no-mutation through `makeStore` + `dispatch` (`cartSlice.test.ts`); `loadCart`/`saveCart` with broken JSON, unknown ids, invalid quantities and a failing storage (`cartStorage.test.ts`); toggling, system theme, saved theme over system, restore after remount, and the error without a provider (`ThemeContext.test.tsx`); product card buttons and totals, and the cart surviving navigation, through the whole app (`ProductCard.test.tsx`, `App.test.tsx`). 27 tests pass; coverage 98% statements, 97% branches (thresholds 80/50).
- **Options considered:** Reducer as a plain function vs through a real store; one component in isolation vs the whole app; per-file providers vs a shared render helper; how to keep `localStorage` clean between tests. Reading: `docs/README.md` → Vitest / RTL links.
- **Decision & justification:** Store through `makeStore` + `dispatch` — "this checks the real path: action → reducer → selector, together with the store setup". Cards through the whole app — "a click on a card must also change the total in the header, so both parts are needed".
- **Concepts explained:** The last `cartStorage` test uses the module-level `store` singleton. The student explained the risk: a second test dispatching `add(1)` would get `{ 1: 2 }`, because the store is created once on import and lives in memory, and `localStorage.clear()` only clears storage, which the store read once at creation.
- **TODO:** Optional: isolate the singleton test (e.g. a fresh module per test) if more tests use the app `store`.

## 2026-12-28 — E2E scope and structure (Feature 9)

- **Did:** Student replaced the example spec with `e2e/shop.spec.ts`: add to cart, change quantity and delete, cart across navigation and reload, theme toggle kept after reload. Locators are by role and accessible name; small helpers (`getCart`, `addBackpack`) live in the spec. Runs against `pnpm build && pnpm preview`; 4 tests pass headless. Products come from the bundled JSON, so there is no network to stub.
- **Options considered:** Which journeys to cover; page-object helper vs inline helpers; how to keep specs isolated (`localStorage` starts clean); stubbing the API with `page.route` vs a real API (not needed with a local JSON). Reading: `docs/README.md` → Playwright links.
- **Decision & justification:** Inline helpers — "a page object will be needed when there are more pages and files". Isolation — "Playwright gives each test a new browser context, like a clean incognito window; `localStorage` is empty there".
- **Concepts explained:** —
- **TODO:** Toggle label still changes ("Dark theme" / "Light theme"); specs find it by regex. Kept as is.
