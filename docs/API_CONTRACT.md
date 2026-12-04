# API Contract

Base path: `/api`

Success: `{ "data": <payload> }`

Error: `{ "error": { "code": "STRING", "message": "Human readable", "details": ... } }`

Main endpoints:

- `POST /auth/register`
- `POST /auth/login`
- `GET /auth/me`
- `GET/PATCH /creators/:id`
- `PATCH /creators/:id/social-accounts/:accountId`
- `POST /creators/:id/refresh-stats`
- `GET/PATCH /business-profile`
- `GET/POST/PATCH /campaigns`
- `PATCH /campaigns/:id/status`
- `PATCH /admin/campaigns/:id/moderate`
- `GET/POST /requests`
- `PATCH /requests/:id/respond`
- `PATCH /requests/:id/withdraw`
- `PATCH /requests/:id/resend`
- `PATCH /requests/:id/deliverable`
- `GET/PATCH /admin/verification/:id`
- `GET /admin/users`
- `PATCH /admin/users/:id/status`
- `GET /admin/audit`

Protected endpoints require `Authorization: Bearer <access-token>`.
