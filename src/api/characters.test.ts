import { fetchCharacters } from './characters';
import { fakeCharactersResponse } from '@/test/fixtures';

describe('fetchCharacters', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('requests the right URL and returns the data', async () => {
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(Response.json(fakeCharactersResponse));

    const data = await fetchCharacters(1, 'rick');

    expect(fetchSpy).toHaveBeenCalledWith(
      expect.stringContaining('page=1&name=rick'),
      expect.anything(),
    );
    expect(data).toEqual(fakeCharactersResponse);
  });

  it('throws on a server error', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(null, { status: 500 }));

    await expect(fetchCharacters(1, '')).rejects.toThrow();
  });

  it('returns an empty result on 404', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(null, { status: 404 }));

    const data = await fetchCharacters(1, 'qwerty');

    expect(data.results).toEqual([]);
    expect(data.info.pages).toBe(0);
  });
});
