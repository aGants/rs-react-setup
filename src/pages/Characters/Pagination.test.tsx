import { screen, waitFor } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';

import { fetchCharacters, fetchCharacter } from '@/api/characters';

import { renderAt, findPanel } from '@/test/helper';
import { fakeCharactersResponse, fakeCharacterResponse } from '@/test/fixtures';

vi.mock('@/api/characters');

beforeEach(() => {
  vi.mocked(fetchCharacters).mockResolvedValue({
    ...fakeCharactersResponse,
    info: { ...fakeCharactersResponse.info, pages: 3 },
  });
  vi.mocked(fetchCharacter).mockResolvedValue(fakeCharacterResponse);
});

describe('Pagination link', () => {
  it('goes to the next page and keeps the search', async () => {
    const router = renderAt('/characters?page=1&search=rick');

    await userEvent.click(await screen.findByRole('link', { name: 'Next' }));

    await waitFor(() => {
      expect(router.state.location).toMatchObject({
        pathname: '/characters',
        search: '?page=2&search=rick',
      });
    });
  });

  it('keeps the details open when the page changes', async () => {
    const router = renderAt('/characters/42?page=1');
    await findPanel();

    await userEvent.click(screen.getByRole('link', { name: 'Next' }));

    await waitFor(() => {
      expect(router.state.location).toMatchObject({
        pathname: '/characters/42',
        search: '?page=2',
      });
    });
    expect(await findPanel()).toBeInTheDocument();
    expect(fetchCharacter).toHaveBeenCalledTimes(1);
  });
});

describe('Pagination edges', () => {
  it('has no Previous link on the first page', async () => {
    renderAt('/characters?page=1');

    expect(await screen.findByText('Page 1 of 3')).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Previous' })).not.toBeInTheDocument();
  });

  it('has no Next link on the last page', async () => {
    renderAt('/characters?page=3');

    expect(await screen.findByText('Page 3 of 3')).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Next' })).not.toBeInTheDocument();
  });

  it('hides the pagination when there are no pages', async () => {
    vi.mocked(fetchCharacters).mockResolvedValue({
      info: { pages: 0, next: null, prev: null },
      results: [],
    });
    const router = renderAt('/characters?page=99');

    await waitFor(() => {
      expect(router.state.navigation.state).toBe('idle');
    });
    expect(await screen.findByRole('list', { name: 'Characters list' })).toBeInTheDocument();
    expect(screen.queryByRole('navigation', { name: 'Pagination' })).not.toBeInTheDocument();
  });
});
