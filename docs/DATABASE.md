# Database

MVP persistence uses `server/data/db.json`, with atomic temporary-file replacement.

Entities:
- Users
- Business profile
- Creator profiles and social accounts
- Campaigns
- Collaboration requests
- Verification queue
- Directory users
- Audit logs

This is shared-state MVP storage, not an organization tenant database. Record ownership is enforced by businessId or creatorId.
