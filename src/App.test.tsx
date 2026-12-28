import { render, screen } from '@testing-library/react';
import { App } from './App';
import { Provider } from 'react-redux';
import { makeStore } from './store/store';
import { MemoryRouter } from 'react-router';

// Smoke test — proves the Vitest + RTL + jsdom + jest-dom setup works.
// Replace / expand with real behavior tests as you build the app (see docs/TASK.md, Feature 8).
describe('App', () => {
  it('renders the starting heading', () => {
    render(
      <Provider store={makeStore()}>
        <MemoryRouter>
          <App />
        </MemoryRouter>
      </Provider>,
    );
    expect(screen.getByRole('heading', { name: /mini-shop/iu })).toBeInTheDocument();
  });
});
