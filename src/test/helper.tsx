import { render } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router';

import { App } from '@/App';
import { ThemeProvider } from '@/context/ThemeContext';
import { makeStore } from '@/store/store';

type RenderAppOptions = { url?: string; items?: Record<number, number> };

export const renderApp = ({ url = '/', items }: RenderAppOptions = {}) =>
  render(
    <Provider store={makeStore(items)}>
      <ThemeProvider>
        <MemoryRouter initialEntries={[url]}>
          <App />
        </MemoryRouter>
      </ThemeProvider>
    </Provider>,
  );
