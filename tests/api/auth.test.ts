import request from 'supertest';
import app from '../../src/app';
import { connectDb, clearDb, closeDb } from '../db';

beforeAll(connectDb);
beforeEach(clearDb);
afterAll(closeDb);

const alice = { username: 'alice', email: 'alice@test.com', password: 'secret123' };

describe('POST /auth/register', () => {
  it('creates a user and never returns the password', async () => {
    const res = await request(app).post('/auth/register').send(alice);
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ username: 'alice', email: 'alice@test.com' });
    expect(res.body.password).toBeUndefined();
  });

  it('makes the first user admin and later users regular users', async () => {
    const first = await request(app).post('/auth/register').send(alice);
    const second = await request(app)
      .post('/auth/register')
      .send({ username: 'bob', email: 'bob@test.com', password: 'secret123' });
    expect(first.body.role).toBe('admin');
    expect(second.body.role).toBe('user');
  });

  it('ignores a role sent by the client', async () => {
    await request(app).post('/auth/register').send(alice);
    const res = await request(app)
      .post('/auth/register')
      .send({ username: 'eve', email: 'eve@test.com', password: 'secret123', role: 'admin' });
    expect(res.body.role).toBe('user');
  });

  it('rejects invalid data with 400', async () => {
    const res = await request(app)
      .post('/auth/register')
      .send({ username: 'x', email: 'not-an-email', password: '1' });
    expect(res.status).toBe(400);
  });

  it('rejects a duplicate email with 409', async () => {
    await request(app).post('/auth/register').send(alice);
    const res = await request(app).post('/auth/register').send({ ...alice, username: 'alice2' });
    expect(res.status).toBe(409);
  });
});

describe('POST /auth/login', () => {
  beforeEach(() => request(app).post('/auth/register').send(alice));

  it('returns a JWT for valid credentials', async () => {
    const res = await request(app).post('/auth/login').send({ email: alice.email, password: alice.password });
    expect(res.status).toBe(200);
    expect(res.body.token).toEqual(expect.any(String));
    expect(res.body.user.email).toBe(alice.email);
    expect(res.body.user.password).toBeUndefined();
  });

  it('returns 401 for a wrong password', async () => {
    const res = await request(app).post('/auth/login').send({ email: alice.email, password: 'wrong-pass' });
    expect(res.status).toBe(401);
  });

  it('returns 401 for an unknown email', async () => {
    const res = await request(app).post('/auth/login').send({ email: 'nobody@test.com', password: 'secret123' });
    expect(res.status).toBe(401);
  });
});

it('answers malformed JSON with 400, not 500', async () => {
  const res = await request(app).post('/auth/login').set('Content-Type', 'application/json').send('{"email":');
  expect(res.status).toBe(400);
});
