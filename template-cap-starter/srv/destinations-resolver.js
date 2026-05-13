const fs = require('fs');
const path = require('path');

function isBtpMode(mode = 'auto') {
  if (mode === 'btp') return true;
  if (mode === 'local') return false;
  return Boolean(process.env.VCAP_SERVICES);
}

function readDefaultEnv() {
  const file = path.join(process.cwd(), 'default-env.json');
  if (!fs.existsSync(file)) return [];

  const content = JSON.parse(fs.readFileSync(file, 'utf8'));
  const destinations = content?.destinations || content?.VCAP_SERVICES?.destination || [];
  if (!Array.isArray(destinations)) return [];
  return destinations;
}

async function resolveDestinations({ mode = 'auto' } = {}) {
  if (isBtpMode(mode)) {
    // Keep BTP adapter pluggable in template projects.
    return [];
  }
  return readDefaultEnv().map(d => ({
    name: d.name,
    url: d.url,
    authentication: d.Authentication || d.authentication || '',
    proxyType: d.ProxyType || d.proxyType || '',
    source: 'local'
  }));
}

module.exports = { isBtpMode, readDefaultEnv, resolveDestinations };
