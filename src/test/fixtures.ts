import type { Character, CharactersResponse } from '@/api/types';

export const fakeCharacterResponse: Character = {
  id: 42,
  name: 'Rick',
  species: 'human',
  status: 'Alive',
  gender: 'Male',
  image: '',
};

export const fakeSecondCharacter: Character = {
  id: 7,
  name: 'Morty',
  species: 'human',
  status: 'Alive',
  gender: 'Male',
  image: '',
};

export const fakeCharactersResponse: CharactersResponse = {
  info: {
    pages: 1,
    next: null,
    prev: null,
  },
  results: [fakeCharacterResponse, fakeSecondCharacter],
};
