const path = require('path');

/** alias → full destination object */
const _cache = new Map();

function populate(destinations) {
  _cache.clear();
  destinations.forEach(d => _cache.set(d.alias, d));
}

function getByAlias(alias) {
  return _cache.get(alias) || null;
}

/** Populate from srv/local-destinations.json (used when running locally). */
function loadFromLocal() {
  try {
    const list = require(path.join(__dirname, 'local-destinations.json'));
    populate(list);
  } catch { /* file missing – no-op */ }
}

module.exports = { populate, getByAlias, loadFromLocal };
