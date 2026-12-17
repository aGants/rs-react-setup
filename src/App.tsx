import { RouterProvider } from 'react-router/dom';
import { router } from './routers/router';

export function App() {
  return <RouterProvider router={router} />;
}
