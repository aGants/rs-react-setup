import { screen, within } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';

import { fetchCharacters, fetchCharacter } from '@/api/characters';

import { renderAt, findPanel, getList } from '@/test/helper';
import { fakeCharactersResponse, fakeCharacterResponse } from '@/test/fixtures';

vi.mock('@/api/characters');

beforeEach(() => {
  vi.mocked(fetchCharacters).mockResolvedValue(fakeCharactersResponse);
});

describe('Character List', () => {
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

describe('Character List links', () => {
  beforeEach(() => {
    vi.mocked(fetchCharacter).mockResolvedValue(fakeCharacterResponse);
  });

  it('opens character details on click', async () => {
    const router = renderAt('/characters?page=1&search=rick');

    const link = await screen.findByRole('link', { name: 'Rick' });
    await userEvent.click(link);

    expect(router.state.location).toMatchObject({
      pathname: '/characters/42',
      search: '?page=1&search=rick',
    });
  });

  it('marks the selected character as active', async () => {
    renderAt('/characters/42');

    await findPanel();

    const activeCharacter = within(getList()).getByRole('link', { name: 'Rick' });
    const notActiveCharacter = within(getList()).getByRole('link', { name: 'Morty' });

    expect(activeCharacter).toHaveAttribute('aria-current', 'page');
    expect(notActiveCharacter).not.toHaveAttribute('aria-current');
  });
});
