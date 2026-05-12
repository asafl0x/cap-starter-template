// © 2026 ASAPIO GmbH. Licensed under Proprietary License.
using { AuditLog } from '../db/schema';

/**
 * Read-only audit trail service.
 * Exposes the AuditLog for display in the Audit view.
 * All authenticated users can read their own entries; Admins can read all entries.
 */
@path: '/audit'
@requires: 'asapio.spendlens.user'
service AuditService {

  @readonly
  entity Log as projection on AuditLog
    order by performedAt desc;

}
