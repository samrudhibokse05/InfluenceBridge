# Deployment

1. Set `JWT_SECRET`, `CORS_ORIGIN`, `PORT` and `DB_PATH`.
2. Set `NODE_ENV=production`.
3. Install dependencies with `npm install`.
4. Run `npm run build`.
5. Start the API with `npm run server`.

Before real deployment, replace JSON persistence with PostgreSQL, provide HTTPS, managed secrets and persistent storage, and remove demo credentials.
