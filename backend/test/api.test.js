// Runs against a running server: npm test (see README).
import assert from 'node:assert/strict';
import test from 'node:test';
import { io } from 'socket.io-client';

const base = process.env.TEST_URL || 'http://localhost:5000';

test('login, validation, CRUD and live events on two clients', async () => {
  let token = '';
  const call = async (method, path, body) => {
    const res = await fetch(`${base}/api${path}`, {
      method,
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: typeof body === 'string' ? body : JSON.stringify(body),
    });
    return { status: res.status, data: res.status === 204 ? null : await res.json() };
  };
  assert.equal((await call('GET', '/equipment')).status, 401);
  const { ADMIN_USERNAME: username, ADMIN_PASSWORD: password } = process.env;
  assert.equal((await call('POST', '/auth/login', { username, password: 'wrong' })).status, 401);
  assert.equal((await call('POST', '/auth/login', { username, password: `${password} ` })).status, 401);
  token = (await call('POST', '/auth/login', { username, password })).data.token;

  const clients = [1, 2].map(() => io(base, { auth: { token }, transports: ['websocket'] }));
  try {
    await Promise.all(clients.map((c) => new Promise((ok) => c.once('connect', ok))));
    const both = (event) => Promise.all(clients.map((c) => new Promise((ok) => c.once(event, ok))));

    assert.equal((await call('POST', '/equipment', { name: ' ' })).status, 400);
    assert.equal((await call('POST', '/equipment', '{bad')).status, 400);
    assert.equal((await call('PUT', '/equipment/abc', {})).status, 400);

    let events = both('equipment:created');
    const item = { name: 'Test ROV', type: 'ROV', status: 'Available' };
    const created = await call('POST', '/equipment', item);
    assert.equal(created.status, 201);
    await events;
    const path = `/equipment/${created.data._id}`;
    assert.ok((await call('GET', '/equipment')).data.some((r) => r._id === created.data._id));

    const stale = { ...item, updatedAt: '2000-01-01T00:00:00.000Z' };
    assert.equal((await call('PUT', path, stale)).status, 409);
    assert.equal((await call('PUT', path, { ...item, updatedAt: 'nonsense' })).status, 400);

    events = both('equipment:updated');
    assert.equal((await call('PUT', path, { ...item, name: 'Renamed' })).data.name, 'Renamed');
    await events;
    assert.equal((await call('PATCH', `${path}/status`, { status: 'Broken' })).status, 400);
    events = both('equipment:updated');
    await call('PATCH', `${path}/status`, { status: 'In Use' });
    assert.equal((await events)[1].status, 'In Use');

    events = both('equipment:deleted');
    assert.equal((await call('DELETE', path)).status, 204);
    await events;
    assert.equal((await call('DELETE', path)).status, 404);
  } finally {
    clients.forEach((c) => c.close());
  }
});
