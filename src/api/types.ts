export type CharactersResponse = {
  info: CharacterInfo;
  results: Character[];
};

type CharacterInfo = {
  pages: number;
  next: string | null;
  prev: string | null;
};

export type Character = {
  id: number;
  name: string;
  species: string;
  status: 'Alive' | 'Dead' | 'unknown';
  gender: 'Female' | 'Male' | 'Genderless' | 'unknown';
  image: string;
};
