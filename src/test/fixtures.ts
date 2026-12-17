import type { CharactersResponse } from '@/api/types';

export const fakeCharactersResponse: CharactersResponse = {
  info: {
    pages: 1,
    next: null,
    prev: null,
  },
  results: [
    {
      id: 1,
      name: 'Rick',
      species: 'human',
      status: 'Alive',
      gender: 'Female',
      image: '',
    },
  ],
};
