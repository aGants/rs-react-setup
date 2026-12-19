import { screen, waitFor, waitForElementToBeRemoved, within } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';

import { fetchCharacters, fetchCharacter } from '@/api/characters';

import { renderAt, findPanel, getList, createDeferred } from '@/test/helper';
import { fakeCharactersResponse, fakeCharacterResponse } from '@/test/fixtures';
import type { Character, CharactersResponse } from '@/api/types';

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

  it('shows a loading indicator while details are loading', async () => {
    const { promise, resolve } = createDeferred<Character>();
    vi.mocked(fetchCharacter).mockReturnValue(promise);

    renderAt('/characters?page=1');
    await userEvent.click(await screen.findByRole('link', { name: 'Rick' }));

    expect(await screen.findByRole('status')).toBeInTheDocument();

    resolve(fakeCharacterResponse);

    await waitForElementToBeRemoved(() => screen.queryByRole('status'));

    const panel = await findPanel();
    expect(within(panel).getByRole('heading', { name: 'Rick' })).toBeInTheDocument();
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

describe('Character List details loading', () => {
  beforeEach(() => {
    vi.mocked(fetchCharacter).mockResolvedValue(fakeCharacterResponse);
  });

  it('does not show the skeleton when only the query changes', async () => {
    const router = renderAt('/characters/42?page=1');
    await findPanel();

    const { promise, resolve } = createDeferred<CharactersResponse>();
    vi.mocked(fetchCharacters).mockReturnValue(promise);

    const navigation = router.navigate('/characters/42?page=2');

    await waitFor(() => {
      expect(router.state.navigation.state).toBe('loading');
    });
    expect(screen.queryByRole('status')).not.toBeInTheDocument();

    resolve(fakeCharactersResponse);
    await navigation;
  });

  it('closes the details while they are loading and ignores the late response', async () => {
    const { promise, resolve } = createDeferred<Character>();
    vi.mocked(fetchCharacter).mockReturnValue(promise);

    const router = renderAt('/characters?page=2&search=rick');
    await userEvent.click(await screen.findByRole('link', { name: 'Rick' }));
    await screen.findByRole('status');

    await userEvent.click(screen.getByRole('link', { name: 'Close details' }));
    resolve(fakeCharacterResponse);

    await waitFor(() => {
      expect(router.state.navigation.state).toBe('idle');
    });
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    expect(screen.queryByRole('region', { name: 'Character details' })).not.toBeInTheDocument();
    expect(router.state.location).toMatchObject({
      pathname: '/characters',
      search: '?page=2&search=rick',
    });
  });
});
