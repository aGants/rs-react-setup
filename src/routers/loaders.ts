import { replace, type LoaderFunctionArgs } from 'react-router';
import { fetchCharacters } from '@/api/characters';

const parsePage = (rawPage: string | null): number | null => {
  const isValid = typeof rawPage === 'string' && /^[1-9]\d*$/u.test(rawPage);
  const parsed = isValid ? Number(rawPage) : null;
  const page = Number.isSafeInteger(parsed) ? parsed : null;
  return page;
};

export const charactersLoader = ({ request }: LoaderFunctionArgs) => {
  const url = new URL(request.url);
  const page = parsePage(url.searchParams.get('page'));

  const search = url.searchParams.get('search') ?? '';

  if (page === null) {
    url.searchParams.set('page', '1');
    throw replace(`${url.pathname}${url.search}`);
  }

  return fetchCharacters(page, search, request.signal);
};
