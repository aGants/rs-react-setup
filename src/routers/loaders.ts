import { data, replace, type LoaderFunctionArgs } from 'react-router';
import { fetchCharacters, fetchCharacter } from '@/api/characters';

const parseNumber = (raw: string | null): number | null => {
  const isValid = typeof raw === 'string' && /^[1-9]\d*$/u.test(raw);
  const parsed = isValid ? Number(raw) : null;
  const page = Number.isSafeInteger(parsed) ? parsed : null;
  return page;
};

export const charactersLoader = async ({ request }: LoaderFunctionArgs) => {
  const url = new URL(request.url);
  const page = parseNumber(url.searchParams.get('page'));

  const search = url.searchParams.get('search') ?? '';

  if (page === null) {
    url.searchParams.set('page', '1');
    throw replace(`${url.pathname}${url.search}`);
  }

  const characters = await fetchCharacters(page, search, request.signal);
  return { characters, page, search };
};

export const characterLoader = async ({ params, request }: LoaderFunctionArgs) => {
  const id = params.id ? parseNumber(params.id) : null;

  if (id === null) {
    throw data('Character not found', { status: 404 });
  }

  const character = await fetchCharacter(id, request.signal);

  if (!character) {
    throw data('Character not found', { status: 404 });
  }

  return character;
};
