export const PATHS = {
  characters: '/characters',
  about: '/about',
} as const;

export const DEFAULT_CHARACTERS_URL = `${PATHS.characters}?page=1`;
