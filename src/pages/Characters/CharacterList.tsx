import { Outlet, useLoaderData } from 'react-router';
import { charactersLoader } from '@/routers/loaders';

const CharacterList = () => {
  const characters = useLoaderData<typeof charactersLoader>();
  return (
    <main>
      <h2>Character List</h2>
      <section className="main-section">
        <ul className="list">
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
