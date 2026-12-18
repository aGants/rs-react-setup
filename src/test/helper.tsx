import { render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { routes } from '@/routers/router';

export const renderAt = (url: string) => {
  const router = createMemoryRouter(routes, { initialEntries: [url] });
  render(<RouterProvider router={router} />);
  return router;
};

export const findPanel = () => screen.findByRole('region', { name: 'Character details' });

export const getList = () => screen.getByRole('list', { name: 'Characters list' });
