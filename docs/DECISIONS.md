# Decisions

DEC-001

Decision: Modular monolith with Express.
Why: Matches MVP scale and existing frontend without adding deployment or operational complexity.
Alternatives: Microservices.
Impact: Fast implementation and straightforward migration of domain boundaries.
Date: 2026-12-04

DEC-002

Decision: JWT bearer authentication and bcrypt password hashing.
Why: Stateless API authentication suitable for an MVP and compatible with a React SPA.
Alternatives: Cookie sessions.
Impact: Frontend stores access tokens; production secret configuration is mandatory.
Date: 2026-12-04

DEC-003

Decision: JSON-file persistence for initial release.
Why: No database infrastructure was present and the MVP is single-instance.
Alternatives: PostgreSQL/MongoDB.
Impact: PostgreSQL migration is required before horizontal scaling or concurrent production use.
Date: 2026-12-04
