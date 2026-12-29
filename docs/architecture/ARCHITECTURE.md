# Target architecture

## Design principles

1. Security and tenant isolation are foundational requirements, not add-ons.
2. The API is the trusted policy-enforcement point; the browser is untrusted.
3. Start with a modular monolith for simpler operation. Keep domain boundaries clear so selected workloads can be split later.
4. Treat all browser input, uploaded files, Git repositories, webhooks and server responses as untrusted.
5. Make provisioning and billing operations auditable and idempotent.
6. Keep the web application separate from privileged hosting-node operations.

## Logical request flow

Browser portals -> TLS/reverse proxy -> API -> authorization/policy checks -> domain modules -> PostgreSQL / Redis queue / storage adapters.

Long-running or privileged tasks should be queued. A future node manager will issue narrowly scoped, authenticated jobs to an outbound-connected server agent. The agent must validate job type, target tenant, expiry, replay protection and authorization before acting.

## Tenant isolation

Every tenant-owned record must have a tenant/customer ownership relationship. API queries must scope reads and writes to the authenticated tenant. Cross-tenant access tests are mandatory. Database-level controls such as row-level security may be added as defence in depth after the data model is designed and tested.

## Hosting-node separation

The control plane (portals, API, billing and metadata) is not the same as the data plane (customer websites, databases, mail and storage). A compromise of a customer website must not grant control-plane or neighbouring-customer access.

## Resilience

Use health checks, queue retry limits, dead-letter handling, rate limits, capacity-aware placement, encrypted offsite backups and restore drills. Do not promise an SLA until redundancy and recovery objectives have been demonstrated in tests.
