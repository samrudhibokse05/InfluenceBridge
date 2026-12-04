# Architecture

InfluenceBridge uses a modular monolith: one Express process with authentication, marketplace, request lifecycle, administration and persistence boundaries.

Client -> TLS/edge -> Express API -> domain services/routes -> JSON repository.

A shared JSON file is acceptable for one-instance MVP demo data. It is not a horizontally scalable database. The architecture separates stores and route modules sufficiently to migrate to PostgreSQL later.

No independent services, message broker or Kubernetes are required for MVP scale.
