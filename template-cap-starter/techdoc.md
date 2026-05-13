# Technical Notes

## Architecture
- CAP service layer is split by responsibility: config, destination, audit, and domain services.
- UI shell is independent from domain pages.
- Settings are persisted in AppConfig singleton.

## Runtime modes
- Local: sqlite with mocked auth.
- Production: hana with xsuaa.

## Operational notes
- Connectivity checks are exposed via ConfigService actions.
- Health endpoint is available at /health.
