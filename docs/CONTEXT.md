# Context

- Project: InfluenceBridge
- Purpose: Marketplace connecting Indian small businesses with influencers.
- Users: Business, Influencer, Admin.
- Core modules: authentication, profiles, creator discovery, campaigns, collaboration requests, verification, moderation, audit logs.
- Frontend: React 19, Vite, TypeScript.
- Backend: Express 4, TypeScript/tsx, modular monolith.
- Database: Atomic JSON file persistence for the academic/MVP release. Replace with relational database before multi-instance production.
- Authentication: Signed JWT bearer tokens and bcrypt password hashing.
- Authorization: Role middleware plus object-level ownership checks.
- Integrations: None confirmed. Social stats and file storage are provider-neutral MVP placeholders.
- Current phase: Backend MVP implementation.
