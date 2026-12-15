import request from 'supertest';
import app from '../../src/app';
import { connectDb, clearDb, closeDb } from '../db';
import { login } from '../helpers';

beforeAll(connectDb);
afterAll(closeDb);

let admin: string, user: string, userId: string;
beforeEach(async () => {
  await clearDb();
  admin = (await login('admin')).token;
  const u = await login('plain');
  user = u.token;
  userId = u.user._id;
});

describe('GET /users/me', () => {
  it('returns the logged-in user', async () => {
    const res = await request(app).get('/users/me').set('Authorization', `Bearer ${user}`);
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ _id: userId, role: 'user' });
  });

  it('requires a token', async () => {
    expect((await request(app).get('/users/me')).status).toBe(401);
  });
});

describe('GET /users', () => {
  it('lists users for an admin, without passwords', async () => {
    const res = await request(app).get('/users').set('Authorization', `Bearer ${admin}`);
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(2);
    expect(res.body[0].password).toBeUndefined();
  });

  it('forbids regular users with 403', async () => {
    expect((await request(app).get('/users').set('Authorization', `Bearer ${user}`)).status).toBe(403);
  });
});

describe('PATCH /users/:id/role', () => {
  it('lets an admin promote a user', async () => {
    const res = await request(app).patch(`/users/${userId}/role`).set('Authorization', `Bearer ${admin}`).send({ role: 'admin' });
    expect(res.status).toBe(200);
    expect(res.body.role).toBe('admin');
  });

  it('rejects an unknown role with 400', async () => {
    const res = await request(app).patch(`/users/${userId}/role`).set('Authorization', `Bearer ${admin}`).send({ role: 'king' });
    expect(res.status).toBe(400);
  });

  it('forbids regular users with 403', async () => {
    const res = await request(app).patch(`/users/${userId}/role`).set('Authorization', `Bearer ${user}`).send({ role: 'admin' });
    expect(res.status).toBe(403);
  });

  it('returns 404 for a missing user', async () => {
    const res = await request(app).patch('/users/000000000000000000000000/role').set('Authorization', `Bearer ${admin}`).send({ role: 'admin' });
    expect(res.status).toBe(404);
  });
});
