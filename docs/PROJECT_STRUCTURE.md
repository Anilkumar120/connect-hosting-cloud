# Project structure and ownership

## Applications (`apps/`)

- `customer-portal`: customer account, plans, orders and hosting control panel.
- `admin-panel`: internal operations, staff access, plans, nodes and audit views.
- `support-portal`: support agent workspace, tickets and customer-approved diagnostics.
- `api`: backend API boundary. The API is the authority for authentication, authorization and business rules.

## Reusable packages (`packages/`)

- `ui`: shared interface components; do not put business authorization here.
- `shared-types`: shared request/response and domain types.
- `validation`: schemas for validating untrusted input at API boundaries.
- `config`: typed configuration and shared tooling configuration.

## Domain services (`services/`)

Business capabilities are grouped by domain. Initially they may be implemented as modules in one deployable API rather than separate microservices. Split services only when scale, security boundaries or operational needs justify it.

## Infrastructure (`infrastructure/`)

- `server-agent`: future authenticated agent installed on managed Linux nodes.
- `node-manager`: placement, health and capacity tracking.
- `provisioning`: future idempotent provisioning workflows.
- `deployment`: controlled release and deployment tooling.
- `security`: policies, hardening and incident-response material.

## Data (`database/`)

Schema, migrations and seed data. Production migrations must be reviewed, versioned and reversible where practical. Never put production customer data or real credentials in seeds.

## Quality (`tests/`)

Unit, integration, end-to-end and security tests. Security tests must cover tenant isolation and authorization failures, not only successful flows.
