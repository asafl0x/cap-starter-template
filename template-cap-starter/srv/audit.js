const cds = require('@sap/cds');
const crypto = require('crypto');

async function log({ tx, actor = 'system', entityType, entityKey, action, description = '', changes = null }) {
  try {
    const row = {
      ID: crypto.randomUUID(),
      performedAt: new Date().toISOString(),
      actor,
      entityType,
      entityKey,
      action,
      description,
      changes: changes ? JSON.stringify(changes) : null
    };
    await tx.run(INSERT.into('AuditLog').entries(row));
  } catch (_err) {
    // Never fail business flow because of audit persistence.
  }
}

function diff(before = {}, after = {}) {
  const changes = {};
  const keys = new Set([...Object.keys(before), ...Object.keys(after)]);
  for (const key of keys) {
    if (before[key] !== after[key]) {
      changes[key] = { old: before[key], new: after[key] };
    }
  }
  return changes;
}

module.exports = { log, diff };
