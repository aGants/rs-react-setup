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

export const fetchCharacters = async (page: number, name: string): Promise<CharactersResponse> => {
  const params = new URLSearchParams({ page: String(page) });
  if (name) params.set('name', name);

  const response = await fetch(`${BASE_URL}/character?${params}`);

  if (response.status === 404) {
    return EMPTY_RESPONSE;
  }
  if (!response.ok) {
    throw new Error(`Failed to load characters: ${response.status}`);
  }

  return (await response.json()) as CharactersResponse;
};
