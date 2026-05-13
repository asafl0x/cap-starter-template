# ASAPIO CAP Starter Template

This starter provides a reusable baseline for new ASAPIO CAP projects.

## Included foundations
- SAPUI5 shell with top navigation, logo area, and collapsible side navigation.
- Generic pages: Home, Settings, Admin.
- CAP backend services for settings, destination browser, and audit log.
- Profile-based runtime configuration for local and production.
- XSUAA role model with user and admin scopes.
- Baseline test setup with Jest.

## Quick start
1. Install dependencies.
2. Start local development.
3. Open the UI shell.

```bash
npm install
npm run dev
```

Open: http://localhost:4004/app/starter/index.html

## How to use this template
1. Rename app ID and package metadata.
2. Replace placeholder pages with domain modules.
3. Extend CDS entities and services in db and srv.
4. Keep security and settings services as shared core.

## Security model
- Base role: asapio.template.user
- Optional admin role: asapio.template.admin

## Secrets policy
Do not commit default-env.json or private credentials files.
