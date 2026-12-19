import { within, screen } from '@testing-library/react';
import { fetchCharacter, fetchCharacters } from '@/api/characters';
import { fakeCharacterResponse, fakeCharactersResponse } from '@/test/fixtures';
import { renderAt, findPanel, getList } from '@/test/helper';
import { userEvent } from '@testing-library/user-event';

vi.mock('@/api/characters');

beforeEach(() => {
  vi.clearAllMocks();

  vi.mocked(fetchCharacters).mockResolvedValue(fakeCharactersResponse);
  vi.mocked(fetchCharacter).mockResolvedValue(fakeCharacterResponse);
});

describe('Character Details', () => {
  it('shows character details', async () => {
    renderAt('/characters/42');

    const panel = await findPanel();
    expect(within(panel).getByText('Rick')).toBeInTheDocument();
  });

  it('requests the character by id from the URL', async () => {
    renderAt('/characters/42');
    await findPanel();

    expect(fetchCharacter).toHaveBeenCalledWith(42, expect.anything());
  });

  it('keeps the list visible next to details', async () => {
    renderAt('/characters/42');
    await findPanel();

    expect(within(getList()).getByText('Rick')).toBeInTheDocument();
  });

  it('does not refetch details when only the query changes', async () => {
    const router = renderAt('/characters/42?page=1');
    await findPanel();

    await router.navigate('/characters/42?page=2');

    expect(fetchCharacters).toHaveBeenCalledTimes(2);
    expect(fetchCharacter).toHaveBeenCalledTimes(1);
  });
});

describe('Character Details errors', () => {
  it('shows "not found" for an invalid id', async () => {
    renderAt('/characters/abc');

    const panel = await findPanel();

    expect(within(getList()).getByText('Rick')).toBeInTheDocument();
    expect(within(panel).getByText('Character not found')).toBeInTheDocument();
    expect(fetchCharacter).not.toHaveBeenCalled();
  });

  it('shows "not found" for a missing character', async () => {
    vi.mocked(fetchCharacter).mockResolvedValue(null);
    renderAt('/characters/999');

    const panel = await findPanel();

    expect(within(getList()).getByText('Rick')).toBeInTheDocument();
    expect(within(panel).getByText('Character not found')).toBeInTheDocument();
  });

  it('shows a generic error when the request fails', async () => {
    vi.mocked(fetchCharacter).mockRejectedValue(new Error('Network'));
    renderAt('/characters/42');

    const panel = await findPanel();

    expect(within(getList()).getByText('Rick')).toBeInTheDocument();
    expect(within(panel).getByText('Something went wrong')).toBeInTheDocument();
  });
});

describe('Character Details close', () => {
  it('closes the details on close click and keeps the query', async () => {
    const router = renderAt('/characters/42?page=2&search=rick');
    await findPanel();

    await userEvent.click(screen.getByRole('link', { name: 'Close details' }));

    expect(router.state.location).toMatchObject({
      pathname: '/characters',
      search: '?page=2&search=rick',
    });
    expect(screen.queryByRole('region', { name: 'Character details' })).not.toBeInTheDocument();
  });

  it('closes the error panel and keeps the query', async () => {
    const router = renderAt('/characters/abc?page=2&search=rick');
    const panel = await findPanel();
    expect(within(panel).getByText('Character not found')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('link', { name: 'Close details' }));

    expect(router.state.location).toMatchObject({
      pathname: '/characters',
      search: '?page=2&search=rick',
    });
    expect(screen.queryByRole('region', { name: 'Character details' })).not.toBeInTheDocument();
  });
});
