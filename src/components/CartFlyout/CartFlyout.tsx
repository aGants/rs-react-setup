import { selectCartTotal } from '@/store/cartSlice';
import { useAppSelector } from '@/store/hooks';
import CartBadge from '@/components/CartBadge/CartBadge';

const CartFlyout = () => {
  const total = useAppSelector(selectCartTotal);
  return (
    <aside className="cart-flyout" aria-label="Cart summary">
      <CartBadge />
      <p>Total: ${total.toFixed(2)}</p>
    </aside>
  );
};

export default CartFlyout;
