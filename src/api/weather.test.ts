import { fetchWeather, geocode } from './weather';

const mockFetch = (body: unknown, ok = true) => {
  const fetchMock = vi.fn().mockResolvedValue({ ok, json: () => Promise.resolve(body) });

  vi.stubGlobal('fetch', fetchMock);

  return fetchMock;
};

describe('weather api', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  describe('geocode', () => {
    it('returns first found place', async () => {
      mockFetch({
        results: [{ name: 'Barcelona', country: 'Spain', latitude: 41.39, longitude: 2.17 }],
      });

      await expect(geocode('Barcelona')).resolves.toEqual({
        name: 'Barcelona, Spain',
        latitude: 41.39,
        longitude: 2.17,
      });
    });

    it('throws readable error when city is not found', async () => {
      mockFetch({});

      await expect(geocode('Qwerty')).rejects.toThrow('City "Qwerty" not found.');
    });

    it('throws readable error when service fails', async () => {
      mockFetch({}, false);

      await expect(geocode('Barcelona')).rejects.toThrow('Weather service is unavailable');
    });
  });

  describe('fetchWeather', () => {
    const forecast = { current: { temperature_2m: 15.4, weather_code: 2 } };

    it('returns current weather', async () => {
      mockFetch(forecast);

      const weather = await fetchWeather(41.39, 2.17, 'metric');

      expect(weather.tempC).toBe(15.4);
      expect(weather.code).toBe(2);
    });

    it('requests fahrenheit for imperial units', async () => {
      const fetchMock = mockFetch(forecast);

      await fetchWeather(41.39, 2.17, 'imperial');

      expect(String(fetchMock.mock.calls[0][0])).toContain('temperature_unit=fahrenheit');
    });

    it('throws readable error when service fails', async () => {
      mockFetch({}, false);

      await expect(fetchWeather(41.39, 2.17, 'metric')).rejects.toThrow(
        'Weather service is unavailable',
      );
    });
  });
});
