import { charactersLoader } from '@/routers/loaders';
import { Outlet, useLoaderData } from 'react-router';

const CharacterList = () => {
  const data = useLoaderData<typeof charactersLoader>();
  return (
    <div>
      <h2>Character List</h2>
      <Outlet />
      <ul>
        {data.results.map((character) => (
          <li key={character.id}>{character.name}</li>
        ))}
      </ul>
    </div>
  );
};

export default CharacterList;
