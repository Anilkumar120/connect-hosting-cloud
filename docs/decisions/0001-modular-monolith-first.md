# ADR 0001: Start with a modular monolith

- Status: Accepted for initial development.
- Decision: Keep domain boundaries clear but deploy a single API initially.
- Reason: Lower operational complexity, easier local development and fewer distributed failure modes while the product is unproven.
- Consequence: Modules must not bypass shared authorization, tenant-scoping, logging or validation standards. Split selected components later only with an explicit architecture decision.
