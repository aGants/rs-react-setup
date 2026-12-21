import { act, screen, waitFor } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';

import { fetchCharacters, fetchCharacter } from '@/api/characters';

import { renderAt, findPanel } from '@/test/helper';
import { fakeCharactersResponse, fakeCharacterResponse } from '@/test/fixtures';

vi.mock('@/api/characters');

beforeEach(() => {
  vi.mocked(fetchCharacters).mockResolvedValue(fakeCharactersResponse);
  vi.mocked(fetchCharacter).mockResolvedValue(fakeCharacterResponse);
});

const getSearchbox = () => screen.getByRole('searchbox', { name: 'Search by name' });

const searchFor = async (text: string) => {
  const input = await screen.findByRole('searchbox', { name: 'Search by name' });
  await userEvent.clear(input);
  await userEvent.type(input, text);
  await userEvent.click(screen.getByRole('button', { name: 'Search' }));
};

describe('Search form', () => {
  it('puts the search into the url and resets the page to 1', async () => {
    const router = renderAt('/characters?page=2');

    await searchFor('rick');

    await waitFor(() => {
      expect(router.state.location).toMatchObject({
        pathname: '/characters',
        search: '?search=rick&page=1',
      });
    });
    expect(fetchCharacters).toHaveBeenLastCalledWith(1, 'rick', expect.anything());
  });

  it('closes the open details', async () => {
    const router = renderAt('/characters/42?page=1');
    await findPanel();

    await searchFor('morty');

    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/characters');
    });
    expect(screen.queryByRole('region', { name: 'Character details' })).not.toBeInTheDocument();
  });
});

describe('Search form state', () => {
  it('shows the previous query after going back', async () => {
    const router = renderAt('/characters?search=rick&page=1');

    await searchFor('morty');
    await waitFor(() => {
      expect(router.state.location.search).toBe('?search=morty&page=1');
    });

    await act(() => router.navigate(-1));

    await waitFor(() => {
      expect(getSearchbox()).toHaveValue('rick');
    });
  });

  it('shows a message when nothing is found', async () => {
    vi.mocked(fetchCharacters).mockResolvedValue({
      info: { pages: 0, next: null, prev: null },
      results: [],
    });
    renderAt('/characters?search=xyz&page=1');

    expect(await screen.findByText('No characters found for "xyz".')).toBeInTheDocument();
  });
});
