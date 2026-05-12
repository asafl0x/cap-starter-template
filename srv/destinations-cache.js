// © 2026 ASAPIO GmbH. Licensed under Proprietary License.
/** alias → full destination object */
const _cache = new Map();

function populate(destinations) {
  _cache.clear();
  destinations.forEach(d => { if (d.alias) _cache.set(d.alias, d); });
}

function getByAlias(alias) {
  return _cache.get(alias) || null;
}

/** Populate from default-env.json — uses fs so changes are always reflected. */
function loadFromLocal() {
  const { readDefaultEnv } = require('./destinations-resolver');
  populate(readDefaultEnv());
}

module.exports = { populate, getByAlias, loadFromLocal };
