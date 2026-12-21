import { NavLink, Outlet, useLoaderData, useLocation, useNavigation } from 'react-router';
import { charactersLoader } from '@/routers/loaders';
import { CharacterLoading } from '@/pages/CharacterDetails';
import { PATHS } from '@/routers/paths';
import Pagination from './Pagination';
import SearchForm from './SearchForm';

const CharacterList = () => {
  const { characters, page, search } = useLoaderData<typeof charactersLoader>();
  const location = useLocation();
  const navigation = useNavigation();

  const nextPath = navigation.location?.pathname;

  const isDetailsLoading =
    navigation.state === 'loading' &&
    nextPath !== undefined &&
    nextPath.startsWith(`${PATHS.characters}/`) &&
    nextPath !== location.pathname;

  return (
    <>
      <h2>Character List</h2>
      <SearchForm search={search} />
      <section className="characters-browser">
        {characters.results.length === 0 ? (
          <p className="empty-state">No characters found{search ? ` for "${search}"` : ''}.</p>
        ) : (
          <ul className="characters-browser__list" aria-label="Characters list">
            {characters.results.map((character) => (
              <li key={character.id}>
                <NavLink to={{ pathname: String(character.id), search: location.search }}>
                  {character.name}
                </NavLink>
              </li>
            ))}
          </ul>
        )}
        {isDetailsLoading ? <CharacterLoading /> : <Outlet />}
      </section>
      <Pagination page={page} totalPages={characters.info.pages} />
    </>
  );
};

export default CharacterList;
