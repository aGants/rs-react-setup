import { loadCart, saveCart } from './cartStorage';
import { add } from './cartSlice';
import { store } from './store';

const STORAGE_KEY = 'mini-shop-cart';

describe('cartStorage', () => {
  it('returns an empty cart when nothing is saved', () => {
    expect(loadCart()).toEqual({});
  });

  it('loads what was saved', () => {
    saveCart({ 1: 2, 17: 1 });

    expect(loadCart()).toEqual({ 1: 2, 17: 1 });
  });

  it.each(['{broken', 'null', '5'])('returns an empty cart for invalid data: %s', (saved) => {
    localStorage.setItem(STORAGE_KEY, saved);

    expect(loadCart()).toEqual({});
  });

  it('drops unknown products and invalid quantities', () => {
    localStorage.setItem(STORAGE_KEY, '{"1":2,"999":3,"2":"x","3":-1,"6":1.5}');

    expect(loadCart()).toEqual({ 1: 2 });
  });

  it('does not throw when the storage is unavailable', () => {
    const setItem = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('Storage is full');
    });

    expect(() => saveCart({ 1: 1 })).not.toThrow();
    expect(setItem).toHaveBeenCalled();

    setItem.mockRestore();
  });

  it('saves the cart after every change in the app store', () => {
    store.dispatch(add(1));

    expect(loadCart()).toEqual({ 1: 1 });
  });
});
