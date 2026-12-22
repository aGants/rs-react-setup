import { configureStore } from '@reduxjs/toolkit';
import cartReducer from './cartSlice';

export const makeStore = () =>
  configureStore({
    reducer: { cart: cartReducer },
  });

export const store = makeStore();

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
