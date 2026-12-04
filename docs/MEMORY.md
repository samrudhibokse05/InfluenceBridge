# PROJECT MEMORY

## Current State
- Express MVP backend is implemented.
- Frontend remains localStorage-backed; backend API is not yet the frontend data source.
- Persistence uses atomic JSON storage for one-process development.

## Completed
- JWT/bcrypt authentication
- Business, influencer and admin role authorization
- Profiles, creator discovery, campaigns, requests and deliverables
- Verification, directory status and audit APIs
- Consistent errors, Helmet, CORS, rate limiting and Zod validation
- Type-check, API test and frontend build
- Creator filtering/pagination and social-account APIs
- Campaign status and admin moderation APIs
- Request resend lifecycle

## In Progress
- Completing missing frontend-compatible lifecycle endpoints
- Updating memory and completion documentation

## Important Decisions
- Modular monolith
- JSON persistence for MVP
- JWT bearer tokens
- Record ownership enforced through profile IDs

## Important Constraints
- Do not add multi-tenancy or SaaS subscription billing
- No confirmed payment, social API or object-storage provider
- JSON persistence is not production-safe for concurrent instances

## Known Issues
- Frontend is not connected to the API yet
- No refresh-token or password-reset implementation
- Demo credential use is development-only
- Social stats refresh is a timestamp refresh, not a provider API sync

## Next Actions
- Connect the React provider to API endpoints
- Migrate persistence to PostgreSQL for real deployment
- Add social and file integrations only when providers are chosen

## Important Files
- `server/app.ts`: Express routes and application composition
- `server/middleware.ts`: JWT authentication, role authorization and errors
- `server/store/jsonStore.ts`: MVP persistence
- `src/context/MarketplaceContext.tsx`: frontend local state and mutations
