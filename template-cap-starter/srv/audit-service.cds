using { AuditLog } from '../db/schema';

@path: '/audit'
@requires: 'asapio.template.admin'
service AuditService {
  @readonly
  entity Logs as projection on AuditLog;
}
