import { render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { routes } from '@/routers/router';

import { fetchCharacters } from '@/api/characters';
import { fakeCharactersResponse } from '@/test/fixtures';

vi.mock('@/api/characters');

const renderAt = (url: string) => {
  const router = createMemoryRouter(routes, { initialEntries: [url] });
  render(<RouterProvider router={router} />);
  return router;
};

describe('CharacterList', () => {
  beforeEach(() => {
    vi.mocked(fetchCharacters).mockResolvedValue(fakeCharactersResponse);
  });

  it('shows characters list', async () => {
    renderAt('/characters?page=1');

    expect(await screen.findByText('Rick')).toBeInTheDocument();
  });

  it('redirects from / to the first page of characters', async () => {
    const router = renderAt('/');

    await screen.findByText('Rick');
    expect(router.state.location).toMatchObject({
      pathname: '/characters',
      search: '?page=1',
    });
  });

  it('fixes an invalid page in the URL', async () => {
    const router = renderAt('/characters?page=abc&search=rick');

    await screen.findByText('Rick');
    expect(router.state.location.search).toBe('?page=1&search=rick');
  });
});
