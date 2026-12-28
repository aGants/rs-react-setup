import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { RootState } from './store';

type CartState = {
  items: Record<number, number>;
};

const initialState: CartState = { items: {} };

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    add: (state, action: PayloadAction<number>) => {
      const id = action.payload;
      state.items[id] = (state.items[id] ?? 0) + 1;
    },
    remove: (state, action: PayloadAction<number>) => {
      delete state.items[action.payload];
    },
    setQuantity: (state, action: PayloadAction<{ id: number; quantity: number }>) => {
      const { id, quantity } = action.payload;

      if (quantity <= 0) {
        delete state.items[id];
        return;
      }
      state.items[id] = quantity;
    },
    clear: () => initialState,
  },
});

export const selectItemQuantity = (state: RootState, id: number) => state.cart.items[id] ?? 0;

export const selectCartTotal = (state: RootState) =>
  state.products.items.reduce(
    (sum, product) => sum + product.price * selectItemQuantity(state, product.id),
    0,
  );

export const selectCartCount = (state: RootState) =>
  Object.values(state.cart.items).reduce((sum, count) => sum + count, 0);

export const { add, remove, setQuantity, clear } = cartSlice.actions;

export default cartSlice.reducer;
