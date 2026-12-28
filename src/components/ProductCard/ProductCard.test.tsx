import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { renderApp } from '@/test/helper';

const title = 'Slim Fit T-Shirt';

const getCard = () => {
  const card = screen.getAllByRole('article').find((item) => within(item).queryByText(title));
  if (!card) throw new Error(`Card "${title}" was not found`);
  return within(card);
};

describe('ProductCard', () => {
  it('disables Decrease and Delete while the product is not in the cart', () => {
    renderApp();

    expect(screen.getByRole('button', { name: `Decrease ${title}` })).toBeDisabled();
    expect(screen.getByRole('button', { name: `Delete ${title}` })).toBeDisabled();
    expect(screen.getByRole('button', { name: `Add ${title}` })).toBeEnabled();
  });

  it('changes the quantity and the totals', async () => {
    const user = userEvent.setup();
    renderApp();

    await user.click(screen.getByRole('button', { name: `Add ${title}` }));
    await user.click(screen.getByRole('button', { name: `Add ${title}` }));
    expect(getCard().getByText('2')).toBeInTheDocument();
    expect(screen.getByText('Total: $44.60')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: `Decrease ${title}` }));
    expect(getCard().getByText('1')).toBeInTheDocument();
    expect(screen.getByText('Total: $22.30')).toBeInTheDocument();
  });

  it('removes only its own product', async () => {
    const user = userEvent.setup();
    renderApp({ items: { 1: 1, 2: 3 } });

    await user.click(screen.getByRole('button', { name: `Delete ${title}` }));

    expect(getCard().getByText('0')).toBeInTheDocument();
    expect(screen.getByText('Cart: 1')).toBeInTheDocument();
    expect(screen.getByText('Total: $109.95')).toBeInTheDocument();
  });
});
