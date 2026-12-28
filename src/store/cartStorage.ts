import products from '@/data/products.json';

const STORAGE_KEY = 'mini-shop-cart';
type ProductsInCart = Record<number, number>;

export const loadCart = (): ProductsInCart => {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}');
    if (typeof saved !== 'object' || saved === null) return {};

    const cart: ProductsInCart = {};
    const entries: [string, unknown][] = Object.entries(saved);
    for (const [id, count] of entries) {
      const isKnown = products.some((product) => product.id === Number(id));
      if (isKnown && typeof count === 'number' && Number.isInteger(count) && count > 0) {
        cart[Number(id)] = count;
      }
    }
    return cart;
  } catch {
    return {};
  }
};

export const saveCart = (productsInCart: ProductsInCart) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(productsInCart));
  } catch {
    // storage is unavailable, the app keeps working
  }
};
