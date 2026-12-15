import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import BuggyButton from '@/components/BuggyButton';

import ErrorBoundary from './ErrorBoundary';

beforeEach(() => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('ErrorBoundary', () => {
  it('renders children when there is no error', () => {
    render(
      <ErrorBoundary>
        <p>Content</p>
      </ErrorBoundary>,
    );

    expect(screen.getByText('Content')).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('shows fallback and logs error when child throws', async () => {
    const user = userEvent.setup();

    render(
      <ErrorBoundary>
        <BuggyButton />
      </ErrorBoundary>,
    );

    await user.click(screen.getByRole('button', { name: /show error/iu }));

    expect(screen.getByRole('alert')).toHaveTextContent(/something went wrong/iu);
    expect(screen.getByRole('button', { name: /try again/iu })).toBeInTheDocument();
    expect(console.error).toHaveBeenCalled();
  });

  it('renders children again after Try again', async () => {
    const user = userEvent.setup();

    render(
      <ErrorBoundary>
        <BuggyButton />
      </ErrorBoundary>,
    );

    await user.click(screen.getByRole('button', { name: /show error/iu }));
    await user.click(screen.getByRole('button', { name: /try again/iu }));

    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /show error/iu })).toBeInTheDocument();
  });
});
