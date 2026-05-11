/**
 * Admin service — informational endpoint for role management.
 *
 * User and role assignment is managed entirely via SAP BTP Cockpit using the
 * role collections defined in xs-security.json (SpendLensViewer, SpendLensManager,
 * SpendLensAdmin). There is no local user store.
 */
@path: '/admin'
@requires: 'Admin'
service AdminService {
  // Intentionally empty — authorization is delegated to XSUAA / BTP Cockpit.
}
