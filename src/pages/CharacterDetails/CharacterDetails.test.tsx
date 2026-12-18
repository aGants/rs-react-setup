import { screen, within } from '@testing-library/react';
import { fetchCharacter, fetchCharacters } from '@/api/characters';
import { fakeCharacterResponse, fakeCharactersResponse } from '@/test/fixtures';
import { renderAt } from '@/test/helper';

vi.mock('@/api/characters');

const findPanel = () => screen.findByRole('region', { name: 'Character details' });
const getList = () => screen.getByRole('list', { name: 'Characters list' });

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
