import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { searchResult } from '@/test/fixtures';

import WeatherCard from './WeatherCard';

describe('WeatherCard', () => {
  it('shows hint before search', () => {
    render(<WeatherCard status="idle" onSave={vi.fn()} />);

    expect(screen.getByText(/search for a city/iu)).toBeInTheDocument();
  });

  it('shows loading indicator', () => {
    render(<WeatherCard status="loading" onSave={vi.fn()} />);

    expect(screen.getByRole('status')).toHaveTextContent(/loading/iu);
  });

  it('shows error message', () => {
    render(<WeatherCard status="error" error="City not found." onSave={vi.fn()} />);

    expect(screen.getByRole('alert')).toHaveTextContent('City not found.');
  });

  it('shows result in selected units', () => {
    render(
      <WeatherCard
        status="success"
        result={{ ...searchResult, units: 'imperial' }}
        onSave={vi.fn()}
      />,
    );

    expect(screen.getByRole('heading', { name: 'Barcelona, Spain' })).toBeInTheDocument();
    expect(screen.getByText('15°F')).toBeInTheDocument();
  });

  it('calls onSave with result', async () => {
    const user = userEvent.setup();
    const onSave = vi.fn();

    render(<WeatherCard status="success" result={searchResult} onSave={onSave} />);

    await user.click(screen.getByRole('button', { name: /save/iu }));

    expect(onSave).toHaveBeenCalledWith(searchResult);
  });

  it('renders nothing on success without result', () => {
    const { container } = render(<WeatherCard status="success" onSave={vi.fn()} />);

    expect(container).toBeEmptyDOMElement();
  });
});
