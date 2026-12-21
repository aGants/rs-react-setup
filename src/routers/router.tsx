import { createBrowserRouter, replace, type RouteObject } from 'react-router';
import { PATHS, DEFAULT_CHARACTERS_URL } from './paths';
import Layout from '@/pages/Layout';
import CharacterList from '@/pages/Characters';
import { characterLoader, charactersLoader } from './loaders';
import CharacterDetails, { CharacterError } from '@/pages/CharacterDetails';
import About from '@/pages/About';
import NotFound from '@/pages/NotFound';

const rootLoader = () => {
  throw replace(DEFAULT_CHARACTERS_URL);
};

export const routes: RouteObject[] = [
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
        loader: charactersLoader,
        children: [
          {
            path: ':id',
            Component: CharacterDetails,
            loader: characterLoader,
            ErrorBoundary: CharacterError,
            shouldRevalidate: ({ currentParams, nextParams, defaultShouldRevalidate }) => {
              if (currentParams.id === nextParams.id) {
                return false;
              }
              return defaultShouldRevalidate;
            },
          },
        ],
      },
      {
        path: PATHS.about,
        Component: About,
      },
      {
        path: '*',
        Component: NotFound,
      },
    ],
  },
];

export const router = createBrowserRouter(routes);
