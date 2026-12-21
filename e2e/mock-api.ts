import type { Page, Route } from '@playwright/test';

const makeCharacter = (id: number, name: string) => ({
  id,
  name,
  status: 'Alive',
  species: 'Human',
  gender: 'Male',
  image: '',
});

const PAGES = [
  [makeCharacter(1, 'Morty Smith')],
  [makeCharacter(2, 'Jerry Smith'), makeCharacter(3, 'Rick Sanchez')],
];
const ALL = PAGES.flat();

const notFound = (route: Route) =>
  route.fulfill({ status: 404, json: { error: 'There is nothing here' } });

const handleList = (route: Route, url: URL) => {
  const page = Number(url.searchParams.get('page') ?? '1');
  const name = url.searchParams.get('name');

  if (name) {
    const found = ALL.filter((c) => c.name.toLowerCase().includes(name.toLowerCase()));
    if (found.length === 0) return notFound(route);
    return route.fulfill({ json: { info: { pages: 1, next: null, prev: null }, results: found } });
  }

  const results = PAGES[page - 1];
  if (!results) return notFound(route);
  return route.fulfill({
    json: { info: { pages: PAGES.length, next: null, prev: null }, results },
  });
};

export const mockApi = async (page: Page) => {
  await page.route(/rickandmortyapi\.com\/api\/character/u, (route) => {
    const url = new URL(route.request().url());
    const id = url.pathname.match(/\/character\/(\d+)$/u)?.[1];

    if (id === undefined) return handleList(route, url);

    const character = ALL.find((c) => c.id === Number(id));
    return character ? route.fulfill({ json: character }) : notFound(route);
  });
};
