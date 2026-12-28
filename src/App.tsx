import ProductList from '@/components/ProductList/ProductList';
import CartFlyout from '@/components/CartFlyout/CartFlyout';

export const App = () => {
  return (
    <main>
      <header className="site-header">
        <h1>Mini-shop</h1>
        <CartFlyout />
      </header>
      <ProductList />
    </main>
  );
};
