# Security

- bcrypt hashes passwords; plaintext passwords are never stored.
- JWT secrets must be provided through `JWT_SECRET` in production.
- Protected APIs require bearer authentication.
- Role middleware and ownership checks protect object operations.
- Helmet, CORS configuration, JSON limits and rate limiting are enabled.
- Zod validates external request bodies.
- Demo credentials are for local development and must not be deployed unchanged.
- Database, user data and access tokens must not be logged or committed.
