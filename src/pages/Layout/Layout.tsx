import { NavLink, Outlet } from 'react-router';
import { PATHS } from '@/routers/paths';

const Layout = () => {
  return (
    <>
      <h1>Character catalog</h1>
      <nav>
        <NavLink to={PATHS.characters}>Characters</NavLink>
        <NavLink to={PATHS.about}>About</NavLink>
      </nav>
      <main>
        <Outlet />
      </main>
    </>
  );
};

export default Layout;
