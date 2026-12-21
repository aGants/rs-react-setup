# Decision log — Character Catalog (Task 2)

## 2026-12-16 — Router choice

- **Did:** Chose the routing library; no code yet. Created working branch `routing_aGants` from `routing` and confirmed it already matches the latest upstream template `routing` branch.
- **Options considered:** React Router vs TanStack Router. Criteria: the API actually needed (nested layout + `Outlet`, path params, search params), data-loading model, learning/bundle cost, how the choice pairs with later state/query libraries into one stack. Reading: `docs/router.md` → _Getting Started_, _API Reference_, _URL values_; TanStack Router docs.
- **Decision & justification:** React Router — "I know the concepts (used v5), the rest I'll learn."
- **Concepts explained:** What changed since v5: `Routes` instead of `Switch`, `element` prop, nested routes rendered via `<Outlet />`, `useNavigate` instead of `useHistory`, `useSearchParams`, the declarative / data / framework modes. Why histories of a repo created from a template don't share commits with the template (pull upstream changes via an `upstream` remote and file checkout, not a merge).
- **TODO:** Learn the v5 → current API delta while building.

## 2026-12-16 — React Router mode: data vs declarative

- **Did:** Chose the router mode; no code yet.
- **Options considered:** Data mode (`createBrowserRouter` + `RouterProvider`, route `loader`s) vs declarative mode (`<BrowserRouter>` + `<Routes>`, fetching inside components). Criteria: app size, where loading/error states live, testability. Reading: `docs/router.md` → _Getting Started_, _Router Provider_ / _Browser Router_.
- **Decision & justification:** Data mode — "In Next.js data loading happens at the route level, and I'll need to learn Next.js, so it's useful to master data mode now."
- **Concepts explained:** —
- **TODO:** Work out how loading indicators (pending navigation) and loader errors are shown, and how routes with loaders are rendered in unit tests.

## 2026-12-16 — URL schema

- **Did:** Defined the URL schema; no code yet.
- **Options considered:** Everything in query (`/?page=2&search=rick&details=5`) vs selected item in the path + list state in query (`/characters/5?page=2&search=rick`) vs everything in the path (`/2/5`); list at `/` vs at its own path with `/` redirecting vs a separate landing page. Criteria: shareable links restore the exact state, what survives closing the detail, back/forward behaviour, detail as a child route rendered via `Outlet`, `?page=1` always present in the URL. Reading: `docs/router.md` → _Routing_ (index/nested routes), _URL values_, `useSearchParams`, `useParams`, `redirect` / `<Navigate>`.
- **Decision & justification:** List at `/characters?page=1&search=…`; the selected character at `/characters/:id` (child of the list) with `page`/`search` kept in the query — "the character is a separate entity, so it belongs in the path; search settings belong in the query." Closing the detail goes back to `/characters` keeping the current `page` and `search` — "so the list stays where it was." List at `/characters` rather than `/` — "it shows what the page is (people in a list), and `/` stays free if a home page is needed later." Opening `/` redirects straight to `/characters?page=1` via `throw replace('/characters?page=1')` in a loader, so no extra history entry is created.
- **Concepts explained:** The detail view is a child route rendered beside the list via `<Outlet />`, not a separate page; the task has no required home page; `?page=1` must be written into the URL even by default (redirect vs `<Navigate>`, push vs replace, normalising invalid `page` values).
- **TODO:** Decide how a missing or invalid `page` on `/characters` itself is normalised.

## 2026-12-16 — Router skeleton (layout, nested routes, root redirect)

- **Did:** Installed `react-router`; `createBrowserRouter` + `RouterProvider` in `App`. Route tree: pathless `Layout` (title, `NavLink`s, `<main><Outlet /></main>`) → index route on `/` with a loader that throws `replace(...)` to the list, `/characters` (`CharacterList` with its own `<Outlet />`) → `:id` placeholder, `/about` placeholder, `*` placeholder. Paths in a `PATHS` constant. Pages in `src/pages/`, router in `src/routers/`. Added an `@/` import alias (`tsconfig` `paths` + `vite-tsconfig-paths`).
- **Options considered:** Root redirect as a sibling route next to the layout vs an index route inside the layout. `element` (a rendered element) vs `Component` (the component itself) on route objects. Reading: `docs/router.md` → _Routing_ (index routes), _Outlet_, _Route_.
- **Decision & justification:** `/` as an index route inside the layout — "`/` is not a separate page, it's the default route for the root." `@/` import alias — "import paths are more convenient to write and read; I like it when they look neat."
- **Concepts explained:** Component vs element (`Layout` vs `<Layout />`) and why `element` expects a `ReactNode`; a parent route only shows its children where it renders `<Outlet />`; index routes match the parent's path; a starter smoke test goes stale when the markup it checks changes.
- **TODO:** Update or replace the stale `App.test.tsx` smoke test (still checks the starter heading) as part of the testing strategy; detail, About and 404 are still placeholders; optionally swap `vite-tsconfig-paths` for Vite's built-in `resolve.tsconfigPaths`.
- **Follow-up:** The root redirect first resolved to `//characters` (a protocol-relative URL, i.e. another host) because of an extra `/` before `PATHS.characters`; the student found and fixed it. All five URLs (`/`, `/characters`, `/characters/5`, `/about`, unknown) checked manually in `pnpm dev`.

## 2026-12-17 — Character list data loading: plan

- **Did:** Planned the list loader and API layer; no code yet. Checked the real API: `/api/character` returns `{ info: { count, pages, next, prev }, results }`; both an empty search (`?name=qwertyzzz`) and an out-of-range page (`?page=999`) return HTTP 404 with `{"error":"There is nothing here"}`.
- **Options considered:** Reading `page`/`search` in a loader (`useSearchParams` vs the loader's `request`); out-of-range page → redirect to the last page / to page 1 / show "nothing found"; where to turn the API's 404 into an empty result (API module / loader / component) and how to tell it from real failures (network, 5xx); request code inline in the loader vs a separate module. Reading: React Router _Data Loading_, route error boundaries; Rick & Morty API docs (character schema).
- **Decision & justification:** Params come from `new URL(request.url).searchParams` in the loader (hooks can't run there). Missing/invalid `page` → redirect to `page=1` keeping the other query params. Out-of-range page and empty search both show "nothing found" — "it's honest, and an old link to a page that no longer exists should just say there's nothing there." The 404 → empty-result conversion lives in the API module, only when the server itself answered 404; anything else stays an error. Request code in a separate API module — "so it's easy to mock."
- **Concepts explained:** Hooks only run inside components during render, a loader runs before render; `searchParams.get()` returns `string | null`; the API treats "no results" as a 404, so the app has to map it to an empty state itself; typing the API response vs the app's own data shape; string unions vs `string` for fields with a fixed set of values.
- **TODO:** Fix the types (`count`/`pages`, `info` + `results` vs own shape, unions for `status`/`gender`); define what counts as an invalid `page` (`null`, `'abc'`, `'0'`, `'-3'`, `'2.5'`) and how it's parsed.

## 2026-12-17 — Characters API module

- **Did:** Added `src/api/types.ts` (`CharactersResponse` = `info` + `results`, exported `Character` with string unions for `status`/`gender`) and `src/api/characters.ts` with `fetchCharacters(page, name)`: builds the query with `URLSearchParams`, maps the server's 404 to an empty response (`pages: 0`, `results: []`), throws on any other non-OK status.
- **Options considered:** Representing "nothing found" as a union with `{ error: string }` vs an empty response of the same shape vs `null`/a flag. Reviewed: a typo (`result` vs `results`) hidden by the `as` cast, unused leftover type, exporting `Character`.
- **Decision & justification:** Empty response of the normal shape (first tried a `{ error }` union) — "an empty response is easier to handle in the component."
- **Concepts explained:** `fetch` doesn't reject on 404/500, so the status must be checked; `as` is a promise to the compiler, not a runtime check; the API module stays free of React/router so it's easy to mock; `request.signal` from the loader can cancel stale fetches.
- **TODO:** Optional: type the empty response (`satisfies`), avoid returning one shared object, rename the value from PascalCase, pass `request.signal` to `fetch`; decide what pagination shows when `pages` is 0.

## 2026-12-17 — Characters list loader

- **Did:** Added `charactersLoader` (`src/routers/loaders.ts`) and attached it to `/characters`. `parsePage` accepts only a positive integer string (`/^[1-9]\d*$/u` + `Number.isSafeInteger`); otherwise the loader sets `page=1` on the current URL and throws `replace(pathname + search)`, keeping `search` and the open detail path. Reads `search` (default `''`) and calls `fetchCharacters(page, search, request.signal)`. `CharacterList` reads the data with `useLoaderData<typeof charactersLoader>()` and renders names in a `<ul>`. Root redirect constant renamed to `DEFAULT_CHARACTERS_URL`.
- **Options considered:** Whether page validation is needed given the 404 → empty mapping (checked: the API answers `abc`/`0`/`-3` with page 1 and `2.5` with page 2, all 200, so the URL would not match the visible page). How to build the redirect URL: fixed constant vs string concatenation vs changing one param on the parsed request URL.
- **Decision & justification:** Validate `page` in the loader before calling the API — invalid values redirect to `page=1` with the other params kept (as decided in the data-loading plan). Abort stale requests by passing `request.signal` to `fetch`.
- **Concepts explained:** Loaders run before render, so hooks aren't available there; a loader that isn't attached to the route makes `useLoaderData()` return `undefined` while the types still look fine; building query strings by concatenation puts `/` and the like inside values and caused an infinite redirect loop (`/characters?page=1/` → `page="1/"` → invalid → redirect again); `async` without `await` adds nothing when the function already returns a promise; `<li>` belongs inside `<ul>`/`<ol>`.
- **TODO:** `App.test.tsx` is red (stale smoke test that now hits the network loader) — handle in the testing step; `<Outlet />` sits above the list — position it for master-detail; pagination controls; what pagination shows when `pages` is 0.

## 2026-12-17 — Unit testing strategy: network mocking

- **Did:** Diagnosed the failing push: the `pre-push` hook runs `pnpm test`, and the starter smoke test in `App.test.tsx` fails — the router renders asynchronously (index loader redirects), `getByRole` queries synchronously, and after the redirect `charactersLoader` would hit the real API. No test code yet.
- **Options considered:** Smoke test: delete / rewrite / leave and bypass the hook. Network: mock the API module (`vi.mock('@/api/characters')`) vs stub global `fetch` vs MSW. Criteria: testing user-visible behaviour vs implementation, what breaks when the request URL or response format changes, setup cost per test. Reading: Vitest _Mocking_, RTL async queries (`findBy*`), React Router `createMemoryRouter`.
- **Decision & justification:** Rewrite the smoke test. Two layers — routing/UI tests never touch the network (the API module is mocked), and `fetchCharacters` gets its own test with `fetch` stubbed — "routing tests shouldn't go to the network; `fetchCharacters` is tested separately."
- **Concepts explained:** Data-router rendering is async (loaders run before the route renders), so tests need `findBy*`; `getBy*` is synchronous; a pre-push hook blocks pushes while tests are red, and bypassing it only moves the failure to CI.
- **Decision & justification (rendering):** `createMemoryRouter(routes, { initialEntries })` instead of `<App />` + `history.pushState` — "it's easier to set the URL in each test." Requires exporting the `routes` array separately from `router`.
- **TODO:** Decide what else to unit-test vs leave to E2E.

## 2026-12-17 — First routing tests

- **Did:** Exported `routes` from `router.tsx` (`router = createBrowserRouter(routes)`, named export only). Replaced the starter smoke test with `CharacterList.test.tsx`: `vi.mock('@/api/characters')` + typed fake `CharactersResponse`, a `renderAt(url)` helper on `createMemoryRouter`, and three tests — the list shows characters, `/` redirects to `/characters?page=1` (checks both `pathname` and `search`), an invalid `page` is fixed to `1` while `search` is kept.
- **Options considered:** — (applies the testing decisions logged above).
- **Decision & justification:** —
- **Concepts explained:** `vi.mock` only replaces the module at exactly that path (a copied path left the real function in place → `mockResolvedValue is not a function`); await once with `findBy*`, then use `getBy*`; assert what's actually rendered, not what's in the data; check `pathname` as well as `search`, or a wrong redirect target passes; Vitest doesn't type-check, so a green `pnpm test` can hide a broken `pnpm build`.
- **TODO:** —

## 2026-12-17 — `fetchCharacters` tests

- **Did:** Added `src/api/characters.test.ts` with `fetch` stubbed via `vi.spyOn(globalThis, 'fetch')` and a shared typed fixture in `src/test/fixtures`: the request URL carries `page` and `name`, data is returned as-is; 500 → throws; 404 → empty result (`results: []`, `pages: 0`). Coverage now 97.4% statements.
- **Options considered:** For the 404 case: export `EMPTY_RESPONSE` and compare against it vs assert the meaningful fields directly in the test.
- **Decision & justification:** Assert `results` is empty and `pages` is 0 directly in the test (no reason given yet).
- **Concepts explained:** A fake server body must match the real shape — `as` inside the module hid the mismatch until the test caught it; a test can be green without testing what its name says (a 400-throws test named "empty result on 404"); break the code on purpose to confirm a test can fail; non-exported module constants aren't visible to tests.
- **TODO:** —

## 2026-12-18 — Master-detail layout: where the detail panel lives

- **Did:** Clarified Feature 4: the detail appears beside the list only while a `:id` route matches; on `/characters?page=N` the `<Outlet />` renders `null`. No code yet.
- **Options considered:** Panel wrapper in `CharacterList` around `<Outlet />` (always in the DOM) vs panel markup inside the detail component vs hiding an empty wrapper with CSS vs rendering the wrapper conditionally on a route match. Criteria: no empty block taking space when nothing is selected, which component owns the panel's markup.
- **Decision & justification:** Panel markup lives inside the detail component — "a wrapper around `Outlet` stays as an empty block when nothing is selected."
- **Concepts explained:** `<Outlet />` renders `null` when no child route matches; "nothing selected" is just "no `:id` in the URL", so there's no separate open/closed state, and closing the detail means navigating to a URL without `:id`.
- **TODO:** Move `<Outlet />` beside the list in `CharacterList`; decide how details load and where the loading indicator shows.

## 2026-12-18 — Character detail loading

- **Did:** Added `fetchCharacter(id, signal)` in the API module (404 → `null`, other non-OK → throws), `characterLoader` on the `:id` route (reuses the renamed `parseNumber`; invalid id → throws), a `CharacterDetails` component reading `useLoaderData<typeof characterLoader>()`, and moved `<Outlet />` beside the list (`.main-section` flex). Editor error "Cannot find module './CharacterDetails'" was a stale TS server cache — `tsc` was clean.
- **Options considered:** Route loader on `:id` vs fetching inside the detail component (effect + local loading/error state). Criteria: where loading and errors are handled, consistency with the list, testability.
- **Decision & justification:** Route loader — "чтобы было так же, как и со списком" (same approach as the list).
- **Concepts explained:** A loader's data is only visible through a component that calls `useLoaderData`; a static `element` ignores it; `tsc` passing while the editor complains usually means restarting the TS server.
- **TODO:** `| null` was added to the `Character` type itself, so list items now need `?.` — decide where "may be missing" belongs; decide what the user sees for an invalid id (thrown error) vs an unknown id (`null` → empty `<div>`); list items aren't links yet; loading indicator for the detail panel.
- **Follow-up:** The student moved `| null` from the `Character` type to the return type of `fetchCharacter` (`Promise<Character | null>`). The list no longer needs `?.`, and `tsc`, lint and tests are green.

## 2026-12-18 — Character detail: "not found" handling

- **Did:** `characterLoader` now throws `data('Character not found', { status: 404 })` both for an invalid `id` and when `fetchCharacter` returns `null`, so it always returns a `Character`. Added a `CharacterError` component (`useRouteError` + `isRouteErrorResponse`) as the `ErrorBoundary` of the `:id` route: a 404 shows "Character not found", any other error shows "Something went wrong", both inside the detail panel.
- **Options considered:** Show the same "not found" message in the panel for both cases, send both to the app-wide 404 page, or handle a malformed id and an unknown character differently. Criteria: does the user care why the character is missing, should the list keep working, and where the "not found" check lives (loader / component / route error boundary). Reading: `docs/router.md`, data loading and error handling (`ErrorBoundary`).
- **Decision & justification:** Same message in the panel via the route's error boundary, because "the list keeps working and the error only shows in the panel."
- **Concepts explained:** An error thrown in a child route's loader is caught by the nearest `ErrorBoundary`, so the parent layout keeps rendering. `throw data(..., { status })` together with `isRouteErrorResponse` tells an expected 404 apart from real failures. Throwing in the loader narrows its return type, so the component gets a plain `Character`.
- **TODO:** Drop the now-unneeded `?.` in `CharacterDetails` and rename its `data` variable. Unit tests for the detail route (found / invalid id / unknown id). Make list items links. Loading indicator for the detail panel.
- **Follow-up (tests):** Added `fetchCharacter` tests (request URL, 500 → throws, 404 → `null`) with a typed single-character fixture `fakeCharacterResponse`. Fixed a wrong expected URL copied from the list test, a fake body of the wrong shape (an array instead of one character) and a duplicated `describe` block. 9 tests green.
- **Follow-up (URL assertion):** The `fetchCharacter` URL check now compares the full URL exactly instead of `stringContaining`, which would also have accepted `/character/420` for id `42`.

## 2026-12-18 — Detail panel tests

- **Did:** Added `CharacterDetails.test.tsx` next to the component (6 tests): the panel shows the character, `fetchCharacter` is called with the id from the URL, and the list stays visible. Errors: an invalid id shows "Character not found" without calling `fetchCharacter`, an unknown id (`null`) shows "Character not found", and a rejected request shows "Something went wrong". Each error case also checks that the list is still rendered. Moved `renderAt` to `src/test/helper.tsx`, used by both test files. Added a `DetailsPanel` wrapper (`<section aria-label="Character details">`) shared by `CharacterDetails` and `CharacterError`. Gave the list an `aria-label`, renamed the layout classes to `characters-browser*` (CSS updated), and removed the duplicate `<main>` from `Layout`. 15 tests green.
- **Options considered:** Test location: a new file next to the component with `renderAt` copied, a new file with `renderAt` in a shared helper, or adding to `CharacterList.test.tsx`. What to mock (both loaders run on `/characters/:id`; `fetchCharacter` resolving / returning `null` / rejecting). Telling "Rick" in the list apart from "Rick" in the panel (separate fixture, `within` + accessible name, role-based query).
- **Decision & justification:** Separate test file next to the component, with `renderAt` in a shared helper and the panel and list found by role and accessible name, then queried with `within`. In the student's words: "`renderAt` and the fixtures live in `src/test/` because several files use them."
- **Concepts explained:** A child route's `ErrorBoundary` keeps the parent rendering, and the test checks this in every error case. `expect(x)` without a matcher asserts nothing. `getBy*` is synchronous while `findBy*` returns a promise, so a helper's name should match the query inside it. RTL checks behaviour, not layout: renamed CSS classes broke the flex layout while all tests stayed green.
- **TODO:** Make list items links (and decide what happens to `?page`/`search` on click); loading indicator for the detail panel.

## 2026-12-18 — Character list items become links

- **Did:** Each list item in `CharacterList` is now a `NavLink` with a relative `pathname` (`String(character.id)`) and the current `location.search`, so `?page`/`search` survive the click. Added `a.active` styling plus base layout CSS. New test: clicking "Rick" navigates to `/characters/42` and keeps `?page=1&search=rick`. 16 tests green, lint and `tsc` clean.
- **Options considered:** `Link` vs `NavLink`; absolute path (`/characters/:id`) vs relative path; how to keep the query string on click. Criteria: whether the selected item needs a visual state, what a relative path resolves against, and whether a shared or bookmarked URL keeps the page and search. Reading: `docs/router.md`, _Navigation_ (`Link`/`NavLink`) and _Hooks_ (`useLocation`).
- **Decision & justification:** `NavLink` with a relative path. In the student's words: `NavLink` "so the selected character can be highlighted in the list", and a relative path "because it links to a child route, which feels more logical."
- **Concepts explained:** A relative `to` resolves against the route the link is rendered in, not the current URL. The student explained it back: "it's read from the component's route". So `to="42"` inside `CharacterList` gives `/characters/42` even when `/characters/7` is open. An active `NavLink` gets `aria-current="page"`, which a test can check without relying on the CSS class.
- **TODO:** Loading indicator for the detail panel.
- **Follow-up (tests):** The navigation test was renamed to `opens character details on click` and moved into a `Character List links` block. Added `marks the selected character as active`: on `/characters/42`, "Rick" has `aria-current="page"` and "Morty" doesn't. 17 tests green.

## 2026-12-18 — Styling approach

- **Did:** Kept plain CSS in `App.css`, with no preprocessor and no new dependency.
- **Options considered:** Plain CSS vs Sass vs CSS Modules (or a mix). The task forbids component libraries but says nothing about styling tools. Criteria: which concrete problem in `App.css` a tool would solve (nesting, variables, class name clashes), what native CSS already covers, and whether the added dependency can be defended. Reading: Vite docs, _Features → CSS_.
- **Decision & justification:** Plain CSS. In the student's words: native nesting and custom properties are enough.
- **Concepts explained:** Sass is a preprocessor, not a component library. Vite compiles `.scss` once `sass` is installed and supports `*.module.css` out of the box.
- **TODO:** —

## 2026-12-18 — Detail panel loading indicator

- **Did:** `CharacterList` reads `useNavigation()`. While a navigation to `/characters/...` is loading, it renders a `CharacterLoading` skeleton in place of `<Outlet />`: an `<output>` with visually hidden "Loading…" text, `aria-hidden` skeleton blocks, a shimmer animation that is turned off under `prefers-reduced-motion`. `CharacterDetails` now shows the image, name, status, gender and species in a `<dl>`. 17 tests green, lint clean.
- **Options considered:** `useNavigation()` (where to call it, how to tell detail loading from list loading) vs deferred data (`<Await>` + `<Suspense>`) vs `HydrateFallback`. Criteria: where the indicator appears, stale character vs empty panel during loading, rapid clicks, how to test it with RTL. Reading: `docs/router.md`, pending UI (`useNavigation`, `Await`).
- **Decision & justification:** `useNavigation` in the list, with a skeleton in the panel. In the student's words: so the skeleton shows only in the panel and the list stays untouched. `shouldRevalidate` on the `:id` route: to avoid unnecessary requests.
- **Concepts explained:** `shouldRevalidate` controls whether a route's loader runs again on navigation. A deferred promise lets a test catch the moment a request is still in flight. Checking that something is absent proves nothing unless the test first waits for the state where it could appear. The student explained it back: "without `waitFor` the check would pass before loading even starts".
- **TODO:** —
- **Follow-up (tests):** The module-level `resolveCharacter` was replaced by a shared `createDeferred<T>()` helper in `src/test/helper.tsx`. New test: when only the query changes, there is no `status` role while the navigation is `loading` (the list's `fetchCharacters` is held pending). Both new tests fail when their code is removed (`shouldRevalidate`, the `nextPath !== location.pathname` check). 20 tests green, lint and `tsc` clean.
- **Follow-up:** The condition now checks `nextPath.startsWith(`${PATHS.characters}/`)` and `nextPath !== location.pathname`, so a change to the query alone doesn't show the skeleton. Added `shouldRevalidate` to the `:id` route: it skips refetching the character when `id` is unchanged. New tests: the skeleton (`role="status"`) shows while a manually resolved `fetchCharacter` promise is pending and disappears once the character renders; a change to the query alone refetches the list but not the character. 19 tests green, lint clean.

## 2026-12-19 — Detail panel close control

- **Did:** `DetailsPanel` now renders a `Link` ("✕", `aria-label="Close details"`) to `{ pathname: PATHS.characters, search: location.search }`, so the close control appears in the loaded, loading and error states of the panel and keeps `page`/`search`. Error text wrapped in `<p>`. CSS for the close control with a `:focus-visible` outline. New test: clicking "Close details" on `/characters/42?page=2` goes to `/characters?page=2` and the panel disappears. 21 tests green, lint and `tsc` clean.
- **Options considered:** `<Link>` vs `<button>` + `useNavigate()`; absolute path vs relative `..` (and `relative="route"` vs `"path"`); close control in `CharacterDetails` only vs in the shared `DetailsPanel`. Criteria: is closing a navigation to another address or an action, Ctrl/Cmd+click and "copy link", the role a screen reader announces and a test queries, what a relative `to` resolves against, whether an error panel should be closable. Reading: `docs/router.md`, _Navigation_ (`Link`, `relative`). The student also tried closing on Escape (a `keydown` listener on `document` in an effect) and then dropped it.
- **Decision & justification:** `Link` — "it's a link to another address." Placed in `DetailsPanel` — "it's the wrapper, so it's logical for the close button to live there." Absolute path — "`..` is resolved from the route, and the skeleton with the close button renders in `/characters`, where `..` leads to `/`; the absolute path always leads to `/characters`." No Escape — "too much for this project; the close link can already be activated with Enter."
- **Concepts explained:** A `document` listener in an effect needs cleanup and reacts to every keypress on the page, including inside a future search field. An object in an effect's dependencies is a new reference each render unless memoised. `to` takes a `To` (string or path object), not a function. Vitest doesn't type-check, so `tsc` has to run separately.
- **TODO:** Known limitation: after closing, focus falls back to `<body>`.
- **Follow-up (tests):** The close test URL now carries `page` and `search`. New tests: closing the error panel (invalid id) keeps the query; closing while the character is still loading (held with `createDeferred`) keeps the query, and once the late response resolves and the navigation is `idle`, neither the skeleton nor the panel shows. The loading tests moved to their own `Character List details loading` block. Removing `search` from `closeTo` fails exactly the three close tests. 23 tests green, lint and `tsc` clean.
- **Concepts explained (tests):** When the click starts from the URL the close link points to, a location assertion passes even if the link does nothing, so the test has to check what the user would see after the pending request finishes.

## 2026-12-21 — About and 404 pages

- **Did:** New `About` page (`h2`, project description with a link to the RS School React course, author, LinkedIn; external links open with `target="_blank"` + `rel="noopener noreferrer"`). New `NotFound` page (`h2` "Page not found", a short explanation, a `Link` "Back to characters" to `DEFAULT_CHARACTERS_URL`). Both wired into the router via `Component`; the `*` route stays inside `Layout`. `<main>` moved from `CharacterList` into `Layout`, so every page gets the landmark. New test: an unknown URL shows the 404 heading, and the link leads to `/characters?page=1`. 24 tests green, lint and `tsc` clean.
- **Options considered:** 404 as a child of `Layout` (header and nav visible) vs a standalone top-level route outside the layout. Criteria: does the user on a 404 still need the navigation, how each option meets "link back to the app", what nested unknown URLs (`/about/x`) show. Reading: `docs/router.md`, _Routing_ (splat route `*`).
- **Decision & justification:** Inside `Layout`. In the student's words: "an error can't be in the navigation bar, and it would be strange if the navigation disappeared."
- **Concepts explained:** `target="blank"` (without the underscore) is a named window that later links reuse, not a new tab each time. A landmark (`<main>`) belongs where it wraps every page once, not inside a single page.
- **TODO:** —
- **Follow-up (tests):** The 404 test is renamed (`Not Found page` → `shows 404 for an unknown url and links back to characters`), and the unused `.button` class is removed. New `About page` test: it starts on `/characters?page=1`, clicks the nav link, then checks the heading, that the pathname is `/about`, and the course link `href`. The apostrophe in "let's" is now the typographic `’` (it satisfies `no-unescaped-entities`). 25 tests green, lint and `tsc` clean.
- **Concepts explained (tests):** The student explained back why both tests mock `fetchCharacters`: both pass through `/characters`, and `charactersLoader` calls it. Without a factory, `vi.mock` turns each export into a mock that returns `undefined`.

## 2026-12-21 — Pagination plan

- **Did:** Planned before coding: a `Pagination` component in `src/pages/Characters/`, rendered in `CharacterList` under the list. Props: `page` and `totalPages` (`info.pages`). It builds its links from the current `location` and changes only `page`. No code yet.
- **Options considered:** Controls: Prev/Next only vs Prev/Next + "Page N of M" vs page numbers (all or a window). `Link` vs `<button>` + `setSearchParams`, and the edges: hide, disable or render no link. Has-next source: `info.next`/`info.prev` vs computing from `page` and `info.pages`. Where `page` comes from: `useSearchParams` in the component vs returned from the loader. Open detail on page change: stays open (`/characters/42?page=2`) vs closes. Out-of-range `?page=99`: empty state vs redirect to the last page vs 404. Criteria: page count (42), keyboard and screen reader use, logic and tests to write, link vs action (Ctrl/Cmd+click, copy link), where parsing and validation live, the URL as the source of truth for page + selected item. Reading: `docs/router.md`, _Hooks_ (`useSearchParams`) and _Navigation_ (`Link`, object `to`); `docs/TASK.md` Feature 3.
- **Decision & justification:**
  - Prev/Next + "Page N of M": "with 42 pages all numbers won't fit, a window of numbers is extra logic and tests, two links plus text are easy from the keyboard and clear to a screen reader."
  - `Link`: "like the close control: changing the page changes the address, Ctrl+click and copy link work." At the edges, a plain `<span>` instead of a link: "`<a>` has no `disabled`, so there is just no link: Tab skips it, a screen reader reads 'Previous' as text, and together with 'Page 1 of 42' it's clear this is the first page. The space under the control stays, so Next doesn't jump."
  - `page` returned from the loader: "it's already parsed and checked in `parseNumber`, parsing stays in one place, and a change of URL format touches only the loader."
  - Bounds from `info.pages` (`totalPages`).
  - Detail stays open, pathname from `location.pathname`: "the URL holds both the page and the selected character, you can page through the list while looking at the card, and 'next page' changes only the list, without closing the panel as a side effect."
  - `?page=99`: Deferred by student — "for now the loader can't tell `?page=99` from an empty search, both come back as a 404 `EMPTY_RESPONSE`." Revisit with search.
- **Concepts explained:** The existing `shouldRevalidate` on `:id` already skips refetching the character when only `page` changes, and the `nextPath !== location.pathname` check keeps the skeleton hidden.
- **TODO:** Empty state ("nothing found") for an empty result — with search, together with `?page=99`.
- **Follow-up (implementation):** `charactersLoader` now returns `{ characters, page }`. `Pagination` (`<nav aria-label="Pagination">`) renders Previous/Next as `Link` (built from `location.pathname` + `location.search`, changing only `page`) or as a `<span>` at the edges, plus "Page N of M". It sits under the list in `CharacterList`.
- **Decision & justification (empty result):** When `totalPages` is 0, the pagination isn't rendered at all — in the student's words: "with 0 pages I don't show the pagination at all."
- **Follow-up (tests):** New `Pagination.test.tsx`. _Pagination link_: Next keeps `search`; a page change keeps `/characters/42` open and calls `fetchCharacter` only once. _Pagination edges_: no Previous link on the first page, no Next link on the last, no pagination when `pages` is 0. Disabling `shouldRevalidate` fails the "keeps the details open" test (2 calls instead of 1). `clearMocks: true` added to the Vitest config in place of a per-file `vi.clearAllMocks()`, so call counts no longer depend on the order of tests. Tests stay next to their components. 30 tests green, lint and `tsc` clean.
- **Concepts explained (tests):** Without clearing mocks between tests, a call-count assertion depends on what earlier tests in the file did.

## 2026-12-21 — Deploy

- **Did:** Deployed to Vercel. `vercel.json` rewrites every path to `/index.html` (SPA fallback), so reloads and direct visits to nested URLs work.
- **Options considered:** GitHub Pages, Netlify or Vercel, as listed in `docs/TASK.md` (Technical Requirements). Criterion: how each host is configured to fall back to `index.html`.
- **Decision & justification:** Declined by student — chose Vercel but gave no reason. Justification still owed.
- **Concepts explained:** —
- **TODO:** Check `/abc` on production (should be the app's 404 inside `Layout`, not the host's). Add the live link to the PR description.

## 2026-12-21 — Search

- **Did:** `SearchForm` (`<search>` + React Router `<Form method="get" action="/characters">`): a labelled `type="search"` input with `key={search}` and `defaultValue={search}`, a hidden `page=1` field, and a submit button. `charactersLoader` also returns `search`. With no results, `CharacterList` shows "No characters found (for "…")." in place of the list. CSS for the form, the pagination and the empty state. Tests (`SearchForm.test.tsx`): the search goes into the URL with `page=1` and calls `fetchCharacters(1, 'rick', …)`; the search closes an open detail; "back" restores the previous query in the field; the empty-state message. 34 tests green, lint and `tsc` clean. The code was written before these decisions were logged; the justifications were given afterwards.
- **Options considered:** Trigger: `<Form method="get">` on submit vs own `onSubmit` + `setSearchParams`/`navigate` vs search as you type with debounce. Page reset: hidden `page=1` field vs in a handler. Open detail: search to `/characters` (closes) vs the current pathname (keeps). Field vs URL: controlled input from the URL vs `key` on the input vs leave it. Empty result vs `?page=99`: tell them apart or not. Criteria: requests and history entries per search, what "back" does, code and tests (fake timers for debounce), whether the selected character is in the new list, what the field shows after "back". Reading: `docs/router.md`, _Hooks_ (`useSearchParams`); React Router `<Form>` (`method="get"`).
- **Decision & justification:**
  - `<Form method="get">` on submit: "one request and one history entry per search, 'back' returns to the previous query, Enter works without extra code, and it can be tested without fake timers."
  - Hidden `page=1`: "not for the reset — without it the loader would redirect to `page=1` anyway — but to avoid that redirect: the `replace` in the loader overwrites the history entry, and 'back' after a search no longer returns to the previous query."
  - `action="/characters"`: "a new search is a new list, and the selected character may not be in it, so the card closes; with pagination the list is the same, only the page changes, so there it stays."
  - `key={search}`: "`defaultValue` is read only on the first render, and `key={search}` recreates the field when `search` in the URL changes, so after 'back' the field shows the previous query again, in one line, without its own state and a sync effect."
  - One message for an empty search and `?page=99` (closes the earlier Deferred): "for the user the difference doesn't matter, there is nothing to look at in both cases, and you can't tell them apart without an extra request: the API answers 404 in both."
- **Concepts explained:** Removing the hidden `page` field leaves the reset test green but fails the "back" test: a loader `replace` redirect overwrites the previous history entry. The student worked this out from the failing test.
- **TODO:** An empty submit gives `?search=&page=1` (undecided). Drop the leftover `async`/`await` inside `waitFor` in the "back" test. E2E (Feature 9). PR with the live link.

## 2026-12-21 — E2E tests (Playwright)

- **Did:** Replaced the starter `e2e/example.spec.ts`. `e2e/mock-api.ts` intercepts `rickandmortyapi.com/api/character` with `page.route`: a two-page fixture, name filtering, and a 404 for an empty search, an out-of-range page and an unknown id, the same way the real API answers. `characters.spec.ts`: paginate with Next (URL + visible names); open a detail, reload on `/characters/1?page=1`, close it (URL keeps `page`); search with Enter from page 2 (URL `?search=rick&page=1`), then an empty result message. `not-found.spec.ts`: an unknown URL shows the 404, and its link leads to `/characters?page=1`. Run headless against the production build (`pnpm build && pnpm preview`): 4 passed.
- **Options considered:** Scope: the four journeys from `docs/TASK.md` (paginate, open/close a detail, search, 404) and anything beyond them. Structure: one spec vs a spec per area; a page-object helper vs inline locators. Network: the real Rick & Morty API vs `page.route` fixtures. Criteria: CI stability, what an E2E test is meant to prove, assertions that survive changes in API data, how many steps repeat across specs. Reading: `docs/README.md` (Playwright link), `playwright.config.ts` (`webServer`, `baseURL`).
- **Decision & justification:**
  - `page.route` fixtures: "because it's someone else's API."
  - Inline locators, no page object: "there are few tests, a page object is extra code; it makes sense to extract one when the app grows."
  - The reload step in the detail test: "to check that the SPA fallback works."
- **Concepts explained:** With `reuseExistingServer` on outside CI, `pnpm e2e` reuses whatever already listens on port 4173, so it can run against a stale build. A server started earlier was still running there, so the coach ran the suite on a fresh build at another port with a temporary config, and left `playwright.config.ts` unchanged.
- **TODO:** Verify the SPA fallback on Vercel itself: `vite preview` has its own fallback and doesn't read `vercel.json`, so the E2E reload step doesn't cover the host.
- **Follow-up:** `not-found.spec.ts` now calls `mockApi` too, so no E2E test reaches the real API. Added the `u` flag to its regex. `e2e` added to `tsconfig.json` `include`, so `tsc` now type-checks the specs and `mock-api.ts` (confirmed with `--listFiles`). E2E: 4 passed on a fresh build. Unit: 34 passed. Coverage: 98% statements, 95.8% branches. Lint and `tsc` clean.
- **Concepts explained (follow-up):** The student explained back: on the real API, "the checks on specific data would fail, and the rest depends on the network." To verify the fallback on Vercel: "by hand, with curl", or point `baseURL` at the Vercel URL. Caveat discussed: the `webServer` block would still build and start the local preview, and `curl` proves the host serves `index.html`, not that the app renders.
