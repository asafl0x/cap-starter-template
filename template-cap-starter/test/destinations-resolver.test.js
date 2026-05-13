const fs = require('fs');
const path = require('path');
const { isBtpMode, readDefaultEnv } = require('../srv/destinations-resolver');

describe('destinations-resolver', () => {
  const tempFile = path.join(process.cwd(), 'default-env.json');

  afterEach(() => {
    if (fs.existsSync(tempFile)) {
      fs.unlinkSync(tempFile);
    }
    delete process.env.VCAP_SERVICES;
  });

  test('isBtpMode respects explicit modes', () => {
    expect(isBtpMode('btp')).toBe(true);
    expect(isBtpMode('local')).toBe(false);
  });

  test('readDefaultEnv returns destination array', () => {
    fs.writeFileSync(tempFile, JSON.stringify({ destinations: [{ name: 'LOCAL', url: 'http://local' }] }));
    const rows = readDefaultEnv();
    expect(rows).toHaveLength(1);
    expect(rows[0].name).toBe('LOCAL');
  });
});
