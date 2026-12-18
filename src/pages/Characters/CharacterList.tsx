import { Outlet, useLoaderData } from 'react-router';
import { charactersLoader } from '@/routers/loaders';

const CharacterList = () => {
  const characters = useLoaderData<typeof charactersLoader>();
  return (
    <main>
      <h2>Character List</h2>
      <section className="characters-browser">
        <ul className="characters-browser__list" aria-label="Characters list">
          {characters.results.map((character) => (
            <li key={character.id}>{character.name}</li>
          ))}
        </ul>
        <Outlet />
      </section>
    </main>
  );
};

export default CharacterList;
