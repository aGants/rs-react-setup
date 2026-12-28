import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { renderApp } from '@/test/helper';

const getCart = () => within(screen.getByRole('complementary', { name: 'Cart summary' }));

describe('App', () => {
  it('shows all products and an empty cart', () => {
    renderApp();

    expect(screen.getByRole('heading', { name: 'Mini-shop' })).toBeInTheDocument();
    expect(screen.getAllByRole('article')).toHaveLength(6);
    expect(getCart().getByText('Cart: 0')).toBeInTheDocument();
    expect(getCart().getByText('Total: $0.00')).toBeInTheDocument();
  });

  it('keeps the cart when navigating to About and back', async () => {
    const user = userEvent.setup();
    renderApp({ items: { 1: 2 } });

    await user.click(screen.getByRole('link', { name: 'About' }));

    expect(screen.getByRole('heading', { name: 'About' })).toBeInTheDocument();
    expect(screen.queryByRole('article')).not.toBeInTheDocument();
    expect(getCart().getByText('Cart: 2')).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: 'Products' }));

    expect(screen.getAllByRole('article')).toHaveLength(6);
    expect(getCart().getByText('Total: $219.90')).toBeInTheDocument();
  });
});
