import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createApp } from '../app';

const dbPath = path.resolve(process.cwd(), 'server/data/test-db.json');
process.env.DB_PATH = dbPath;
process.env.JWT_SECRET = 'test-secret';
process.env.DEMO_PASSWORD = 'Password123!';

test.after(() => {
  if (fs.existsSync(dbPath)) fs.unlinkSync(dbPath);
});

test('health, login, protected route and role enforcement', async () => {
  const app = createApp();
  const server = app.listen(0);
  await new Promise<void>((resolve) => server.once('listening', resolve));
  const address = server.address();
  assert(address && typeof address !== 'string');
  const base = `http://127.0.0.1:${address.port}`;

  try {
    const health = await fetch(`${base}/api/health`);
    assert.equal(health.status, 200);

    const login = await fetch(`${base}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'meera@kalaaribotanicals.in', password: 'Password123!', role: 'business' }),
    });
    assert.equal(login.status, 200);
    const loginBody = await login.json();
    const token = loginBody.data.token;

    const me = await fetch(`${base}/api/auth/me`, { headers: { Authorization: `Bearer ${token}` } });
    assert.equal(me.status, 200);

    const forbidden = await fetch(`${base}/api/admin/users`, { headers: { Authorization: `Bearer ${token}` } });
    assert.equal(forbidden.status, 403);

    const creators = await fetch(`${base}/api/creators?niche=Fashion&sort=followers&page=1&limit=5`, { headers: { Authorization: `Bearer ${token}` } });
    assert.equal(creators.status, 200);
    const creatorBody = await creators.json();
    assert.equal(Array.isArray(creatorBody.data), true);
    assert.equal(typeof creatorBody.meta.total, 'number');
  } finally {
    await new Promise<void>((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
  }
});
