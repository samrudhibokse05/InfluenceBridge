# Validation

Zod schemas validate authentication, registration, campaign and request inputs.

Backend validation is authoritative; frontend validation is not a security boundary.

IDs, roles and ownership come from authenticated identity or persisted records, never from arbitrary client fields.
