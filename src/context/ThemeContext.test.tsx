import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import ThemeToggle from '@/components/ThemeToggle/ThemeToggle';
import { ThemeProvider } from './ThemeContext';

const renderToggle = () =>
  render(
    <ThemeProvider>
      <ThemeToggle />
    </ThemeProvider>,
  );

const getTheme = () => document.documentElement.dataset.theme;

describe('ThemeContext', () => {
  it('toggles the theme and back', async () => {
    const user = userEvent.setup();
    renderToggle();
    expect(getTheme()).toBe('light');

    await user.click(screen.getByRole('button', { name: /dark theme/iu }));
    expect(getTheme()).toBe('dark');

    await user.click(screen.getByRole('button', { name: /light theme/iu }));
    expect(getTheme()).toBe('light');
  });

  it('uses the system theme when nothing is saved', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true }));
    renderToggle();

    expect(getTheme()).toBe('dark');
  });

  it('prefers the saved theme over the system one', () => {
    localStorage.setItem('mini-shop-theme', 'light');
    vi.stubGlobal('matchMedia', () => ({ matches: true }));
    renderToggle();

    expect(getTheme()).toBe('light');
  });

  it('restores the chosen theme after a remount', async () => {
    const user = userEvent.setup();
    const { unmount } = renderToggle();
    await user.click(screen.getByRole('button', { name: /dark theme/iu }));
    unmount();

    renderToggle();

    expect(getTheme()).toBe('dark');
  });

  it('throws a clear error without the provider', () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});

    expect(() => render(<ThemeToggle />)).toThrow('useTheme must be used within ThemeProvider');

    consoleError.mockRestore();
  });
});
