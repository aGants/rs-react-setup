import { createBrowserRouter, replace } from 'react-router';
import { PATHS } from './paths';
import Layout from '@/pages/Layout';
import CharacterList from '@/pages/Characters';

const rootLoader = () => {
  throw replace(`${PATHS.characters}?page=1`);
};

export const router = createBrowserRouter([
  {
    Component: Layout,
    children: [
      {
        index: true,
        loader: rootLoader,
      },
      {
        path: PATHS.characters,
        Component: CharacterList,
        children: [{ path: ':id', element: <div>Character Details</div> }],
      },
      {
        path: PATHS.about,
        element: <div>About</div>,
      },
      {
        path: '*',
        element: <div>Not Found</div>,
      },
    ],
  },
]);

export default router;
