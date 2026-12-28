import {
  add,
  clear,
  remove,
  selectCartCount,
  selectCartTotal,
  selectItemQuantity,
  setQuantity,
} from './cartSlice';
import { makeStore } from './store';

describe('cart actions', () => {
  it('adds a product and increases its quantity', () => {
    const store = makeStore();

    store.dispatch(add(1));
    store.dispatch(add(1));

    expect(store.getState().cart.items).toEqual({ 1: 2 });
  });

  it('removes a product completely', () => {
    const store = makeStore({ 1: 2, 2: 1 });

    store.dispatch(remove(1));

    expect(store.getState().cart.items).toEqual({ 2: 1 });
  });

  it('sets an exact quantity', () => {
    const store = makeStore({ 1: 2 });

    store.dispatch(setQuantity({ id: 1, quantity: 5 }));

    expect(store.getState().cart.items).toEqual({ 1: 5 });
  });

  it.each([0, -1])('removes a product when its quantity becomes %i', (quantity) => {
    const store = makeStore({ 1: 2 });

    store.dispatch(setQuantity({ id: 1, quantity }));

    expect(store.getState().cart.items).toEqual({});
  });

  it('clears the cart', () => {
    const store = makeStore({ 1: 2, 2: 1 });

    store.dispatch(clear());

    expect(store.getState().cart.items).toEqual({});
  });
});

describe('cart state', () => {
  it('does not mutate the previous state', () => {
    const store = makeStore({ 1: 1 });
    const previousItems = store.getState().cart.items;

    store.dispatch(add(1));

    expect(previousItems).toEqual({ 1: 1 });
    expect(store.getState().cart.items).not.toBe(previousItems);
  });
});

describe('cart selectors', () => {
  it('returns the quantity of a product, or 0 when it is not in the cart', () => {
    const state = makeStore({ 1: 2 }).getState();

    expect(selectItemQuantity(state, 1)).toBe(2);
    expect(selectItemQuantity(state, 2)).toBe(0);
  });

  it('counts all items and their total price', () => {
    const state = makeStore({ 1: 2, 2: 1 }).getState();

    expect(selectCartCount(state)).toBe(3);
    expect(selectCartTotal(state)).toBeCloseTo(242.2);
  });
});
