import type { CharactersResponse } from './types';

const BASE_URL = 'https://rickandmortyapi.com/api';

const EMPTY_RESPONSE = {
  info: {
    pages: 0,
    next: null,
    prev: null,
  },
  results: [],
};

export const fetchCharacters = async (
  page: number,
  search: string,
  signal?: AbortSignal,
): Promise<CharactersResponse> => {
  const params = new URLSearchParams({ page: String(page) });
  if (search) params.set('name', search);

  const response = await fetch(`${BASE_URL}/character?${params}`, { signal });

  if (response.status === 404) {
    return EMPTY_RESPONSE;
  }
  if (!response.ok) {
    throw new Error(`Failed to load characters: ${response.status}`);
  }

  return (await response.json()) as CharactersResponse;
};
