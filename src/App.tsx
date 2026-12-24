import CartBadge from '@/components/CartBadge/CartBadge';
import ProductList from '@/components/ProductList/ProductList';

export const App = () => {
  return (
    <main>
      <h1>Mini-shop</h1>
      <CartBadge />
      <ProductList />
    </main>
  );
};
