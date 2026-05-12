// © 2026 ASAPIO GmbH. Licensed under Proprietary License.
'use strict';
const cds = require('@sap/cds');

/**
 * Write a single entry to the AuditLog table.
 * All parameters except `changes` are required.
 * Errors are swallowed and logged — audit failures must never block the business operation.
 *
 * @param {object} entry
 * @param {string} entry.actor       - req.user.id or 'system'
 * @param {string} entry.entityType  - 'Config' | 'Alert' | 'User'
 * @param {string} entry.entityKey   - primary key of the affected row
 * @param {string} entry.action      - 'CREATE' | 'UPDATE' | 'DELETE' | 'TEST_CONNECTION' | 'DISMISS' | 'SET_PASSWORD'
 * @param {string} [entry.description]
 * @param {object} [entry.changes]   - { field: { old, new } }
 */
async function log({ actor, entityType, entityKey, action, description, changes } = {}) {
  try {
    const { AuditLog } = cds.db.entities;
    await INSERT.into(AuditLog).entries({
      ID:          cds.utils.uuid(),
      performedAt: new Date().toISOString(),
      actor:       actor || 'unknown',
      entityType,
      entityKey:   String(entityKey ?? ''),
      action,
      description: description || null,
      changes:     changes ? JSON.stringify(changes, null, 2) : null,
    });
  } catch (err) {
    cds.log('audit').error('Failed to write audit log entry', err.message, { entityType, entityKey, action });
  }
}

/**
 * Diff two plain objects and return only the changed scalar fields.
 * Omits the specified sensitive fields entirely.
 *
 * @param {object} before
 * @param {object} after
 * @param {string[]} [sensitive] - field names whose values are never logged
 * @returns {{ [field]: { old, new } }}
 */
function diff(before, after, sensitive = []) {
  const changes = {};
  const sensitiveSet = new Set(sensitive);
  for (const [k, newVal] of Object.entries(after || {})) {
    if (sensitiveSet.has(k)) continue;
    const oldVal = before?.[k];
    if (oldVal !== newVal) {
      changes[k] = { old: oldVal ?? null, new: newVal ?? null };
    }
  }
  return Object.keys(changes).length ? changes : null;
}

module.exports = { log, diff };
