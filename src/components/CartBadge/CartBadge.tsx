import { selectCartCount } from '@/store/cartSlice';
import { useAppSelector } from '@/store/hooks';

const CartBadge = () => {
  const cartCount = useAppSelector(selectCartCount);

  return <p>Cart: {cartCount}</p>;
};

export default CartBadge;
