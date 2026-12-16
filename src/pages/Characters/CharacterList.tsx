import { Outlet } from 'react-router';

const CharacterList = () => {
  return (
    <div>
      <h2>Character List</h2>
      <Outlet />
    </div>
  );
};

export default CharacterList;
