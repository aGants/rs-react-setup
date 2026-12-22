import { useAppDispatch } from './store/hooks';
import { add } from './store/cartSlice';

import { useAppSelector } from './store/hooks';
import { selectCartCount } from './store/cartSlice';

export const CartBadge = () => {
  const cartCount = useAppSelector(selectCartCount);

  return <p>Cart: {cartCount}</p>;
};

export const App = () => {
  const dispatch = useAppDispatch();

  return (
    <main>
      <h1>Mini-shop — start here</h1>
      <CartBadge />
      <p>
        Open <code>docs/TASK.md</code> for the requirements, then work through them with your AI
        assistant as a coach (see <code>AGENTS.md</code>). Log every decision in{' '}
        <code>CHANGELOG.md</code>.
      </p>
      <button type="button" onClick={() => dispatch(add(1))}>
        Add item 1
      </button>
      <button type="button" onClick={() => dispatch(add(2))}>
        Add item 2
      </button>
    </main>
  );
};
