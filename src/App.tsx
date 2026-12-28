import { NavLink, Route, Routes } from 'react-router';

import About from '@/pages/About/About';
import ProductList from '@/pages/ProductList/ProductList';

import CartFlyout from '@/components/CartFlyout/CartFlyout';
import ThemeToggle from '@/components/ThemeToggle/ThemeToggle';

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
        <ThemeToggle />
      </header>
      <Routes>
        <Route path="/" element={<ProductList />} />
        <Route path="/about" element={<About />} />
      </Routes>
    </main>
  );
};
