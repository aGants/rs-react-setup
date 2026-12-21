import { screen } from '@testing-library/react';

import { renderAt } from '@/test/helper';
import userEvent from '@testing-library/user-event';
import { fetchCharacters } from '@/api/characters';
import { fakeCharactersResponse } from '@/test/fixtures';

vi.mock('@/api/characters');

describe('About page', () => {
  beforeEach(() => {
    vi.mocked(fetchCharacters).mockResolvedValue(fakeCharactersResponse);
  });

  it('opens from the nav link and links to the React course', async () => {
    const router = renderAt('/characters?page=1');

    await userEvent.click(await screen.findByRole('link', { name: 'About' }));

    expect(await screen.findByRole('heading', { name: 'About' })).toBeInTheDocument();

    expect(
      screen.getByRole('link', { name: 'The Rolling Scopes School React course' }),
    ).toHaveAttribute('href', 'https://rs.school/courses/reactjs');

    expect(router.state.location.pathname).toBe('/about');
  });
});
