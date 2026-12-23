import { createSlice } from '@reduxjs/toolkit';
import type { RootState } from './store';
import products from '@/data/products.json';

export type Product = {
  id: number;
  title: string;
  price: number;
  image: string;
};

type ProductsSlice = { items: Product[] };

const initialState: ProductsSlice = { items: products };

const productsSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {},
});

export const selectProducts = (state: RootState) => state.products.items;
export default productsSlice.reducer;
