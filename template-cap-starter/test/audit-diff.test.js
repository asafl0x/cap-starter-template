const { diff } = require('../srv/audit');

describe('audit diff', () => {
  test('returns only changed fields', () => {
    const changes = diff({ a: 1, b: 2 }, { a: 1, b: 3 });
    expect(changes).toEqual({ b: { old: 2, new: 3 } });
  });
});
