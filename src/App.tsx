import { NavLink, Route, Routes } from 'react-router';

import ProductList from '@/components/ProductList/ProductList';
import CartFlyout from '@/components/CartFlyout/CartFlyout';
import About from '@/components/About/About';

export const App = () => {
  return (
    <main>
      <header className="site-header">
        <h1>Mini-shop</h1>
        <nav aria-label="Main">
          <NavLink to="/">Products</NavLink>
          <NavLink to="/about">About</NavLink>
        </nav>
        <CartFlyout />
      </header>
      <Routes>
        <Route path="/" element={<ProductList />} />
        <Route path="/about" element={<About />} />
      </Routes>
    </main>
  );
};
