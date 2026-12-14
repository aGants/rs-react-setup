import { savedLocation as base, weather } from '../test/fixtures';

import { locationsReducer } from './locationsReducer';

describe('locationsReducer: add and remove', () => {
  it('adds a location', () => {
    expect(locationsReducer([], { type: 'add', location: base })).toEqual([base]);
  });

  it('does not add duplicate location', () => {
    const duplicate = { ...base, id: '2' };

    expect(locationsReducer([base], { type: 'add', location: duplicate })).toEqual([base]);
  });

  it('adds same city with different units', () => {
    const imperial = { ...base, id: '2', units: 'imperial' as const };

    expect(locationsReducer([base], { type: 'add', location: imperial })).toHaveLength(2);
  });

  it('removes a location by id', () => {
    expect(locationsReducer([base], { type: 'remove', id: '1' })).toEqual([]);
  });
});

describe('locationsReducer: fetch actions', () => {
  it('sets loading and clears old error on fetchStart', () => {
    const withError = { ...base, status: 'error' as const, error: 'oops' };
    const [result] = locationsReducer([withError], { type: 'fetchStart', id: '1' });

    expect(result.status).toBe('loading');
    expect(result.error).toBeUndefined();
  });

  it('saves weather on fetchSuccess', () => {
    const [result] = locationsReducer([base], { type: 'fetchSuccess', id: '1', weather });

    expect(result.status).toBe('success');
    expect(result.weather).toEqual(weather);
  });

  it('saves error text on fetchError', () => {
    const [result] = locationsReducer([base], { type: 'fetchError', id: '1', error: 'Failed' });

    expect(result.status).toBe('error');
    expect(result.error).toBe('Failed');
  });

  it('ignores actions for unknown id', () => {
    const state = [base];

    expect(locationsReducer(state, { type: 'fetchSuccess', id: '999', weather })).toEqual(state);
  });

  it('does not mutate previous state', () => {
    const state = [base];

    locationsReducer(state, { type: 'fetchStart', id: '1' });

    expect(state[0].status).toBe('idle');
  });
});
