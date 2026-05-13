const { buildAlias, populate, getByAlias } = require('../srv/destinations-cache');

describe('destinations-cache', () => {
  test('buildAlias normalizes names', () => {
    expect(buildAlias('My DEST 01')).toBe('my-dest-01');
  });

  test('populate and getByAlias store destinations by alias', () => {
    populate([{ name: 'S4 DEV', url: 'https://example.local' }]);
    expect(getByAlias('s4-dev')).toEqual({ name: 'S4 DEV', url: 'https://example.local' });
  });
});
