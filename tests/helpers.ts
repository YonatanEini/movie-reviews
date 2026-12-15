import request from 'supertest';
import app from '../src/app';

let n = 0;
// Registers a fresh user and returns its token. The first user in a clean DB is the admin.
export async function login(name = `user${++n}`) {
  const user = { username: name, email: `${name}@test.com`, password: 'secret123' };
  await request(app).post('/auth/register').send(user);
  const res = await request(app).post('/auth/login').send({ email: user.email, password: user.password });
  return { token: res.body.token as string, user: res.body.user };
}
