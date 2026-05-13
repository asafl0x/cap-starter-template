const cache = new Map();

function buildAlias(name) {
  return String(name || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function populate(destinations = []) {
  cache.clear();
  for (const destination of destinations) {
    const alias = buildAlias(destination.name);
    cache.set(alias, destination);
  }
}

function getByAlias(alias) {
  return cache.get(alias);
}

module.exports = { buildAlias, populate, getByAlias };
