import { configureStore } from '@reduxjs/toolkit';
import cartReducer from './cartSlice';
import productsReducer from './productsSlice';
import { loadCart, saveCart } from './cartStorage';

export const makeStore = (items: Record<number, number> = {}) =>
  configureStore({
    reducer: { cart: cartReducer, products: productsReducer },
    preloadedState: { cart: { items } },
  });

export const store = makeStore(loadCart());

let prevItems = store.getState().cart.items;
store.subscribe(() => {
  const { items } = store.getState().cart;
  if (items === prevItems) return;
  prevItems = items;
  saveCart(items);
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
