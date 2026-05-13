# Copilot Instructions for ASAPIO CAP Starter Projects

## Purpose
Use this starter to create domain-specific CAP applications while preserving shared ASAPIO architecture principles.

## Required principles
- Keep app shell consistency: top header, logo area, side navigation, routed pages.
- Keep configuration as a dedicated service with persisted singleton settings.
- Keep destination handling isolated from domain services.
- Keep audit logging centralized and non-blocking.
- Keep role checks explicit in CDS annotations.

## Development guardrails
- Keep domain logic out of shell and shared infrastructure modules.
- Prefer pure utility modules for formatting, filtering, and date handling.
- Write tests for utility and service behavior before adding advanced UI logic.
- Do not hardcode credentials or system-specific URLs.

## Extension workflow
1. Add domain entities in db/schema.cds.
2. Add a dedicated service pair in srv/<name>-service.cds and srv/<name>-service.js.
3. Add a routed page in manifest.json and matching view/controller.
4. Subscribe to shell events instead of creating cross-controller coupling.
