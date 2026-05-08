using { AppUser, AppUserRole, AppUserScope } from '../db/schema';

/**
 * Admin service — user management for service-auth mode.
 * In basic/principal mode, users are managed via SAP or BTP; this service is still
 * accessible to read the (empty) user list and see the current auth mode.
 */
@path: '/admin'
service AdminService {

  entity Users as projection on AppUser {
    ID, username, displayName, email, isActive, lastLogin, createdAt, createdBy,
    roles : redirected to Roles
  };

  entity Roles as projection on AppUserRole {
    ID, role,
    user : redirected to Users,
    scopes : redirected to Scopes
  };

  entity Scopes as projection on AppUserScope {
    ID, dimension, value,
    userRole : redirected to Roles
  };

  action CreateUser(
    username    : String(100),
    password    : String(200),
    displayName : String(200),
    email       : String(200),
    role        : String(20)
  ) returns Boolean;

  action SetPassword(
    userId   : UUID,
    password : String(200)
  ) returns Boolean;
}
