import { screen, waitFor } from '@testing-library/react';

import { renderAt } from '@/test/helper';
import userEvent from '@testing-library/user-event';
import { fetchCharacters } from '@/api/characters';
import { fakeCharactersResponse } from '@/test/fixtures';

vi.mock('@/api/characters');

describe('Not Found page', () => {
  beforeEach(() => {
    vi.mocked(fetchCharacters).mockResolvedValue(fakeCharactersResponse);
  });

  it('shows 404 for an unknown url and links back to characters', async () => {
    const router = renderAt('/abc/49');

    expect(await screen.findByRole('heading', { name: 'Page not found' })).toBeInTheDocument();

    await userEvent.click(await screen.findByRole('link', { name: 'Back to characters' }));

    await waitFor(() => {
      expect(router.state.location).toMatchObject({
        pathname: '/characters',
        search: '?page=1',
      });
    });
  });
});
