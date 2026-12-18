import { NavLink, Outlet, useLoaderData, useLocation } from 'react-router';
import { charactersLoader } from '@/routers/loaders';

const CharacterList = () => {
  const characters = useLoaderData<typeof charactersLoader>();
  const location = useLocation();
  return (
    <main>
      <h2>Character List</h2>
      <section className="characters-browser">
        <ul className="characters-browser__list" aria-label="Characters list">
          {characters.results.map((character) => (
            <li key={character.id}>
              <NavLink to={{ pathname: String(character.id), search: location.search }}>
                {character.name}
              </NavLink>
            </li>
          ))}
        </ul>
        <Outlet />
      </section>
    </main>
  );
};

export default CharacterList;
