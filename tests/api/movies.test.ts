import request from 'supertest';
import app from '../../src/app';
import { connectDb, clearDb, closeDb } from '../db';
import { login } from '../helpers';

beforeAll(connectDb);
afterAll(closeDb);

const matrix = {
  title: 'The Matrix', year: 1999, genre: 'Sci-Fi', director: 'Lana Wachowski',
  actors: ['Keanu Reeves', 'Carrie-Anne Moss'], description: 'A hacker learns the truth.',
};
const heat = { title: 'Heat', year: 1995, genre: 'Crime', director: 'Michael Mann', actors: ['Al Pacino'] };

let admin: string, owner: string, other: string, ownerId: string;
beforeEach(async () => {
  await clearDb();
  admin = (await login('admin')).token; // first user = admin
  const o = await login('owner');
  owner = o.token;
  ownerId = o.user._id;
  other = (await login('other')).token;
});

const create = (token: string, body: object = matrix) =>
  request(app).post('/movies').set('Authorization', `Bearer ${token}`).send(body);

describe('POST /movies', () => {
  it('creates a movie and stores its creator', async () => {
    const res = await create(owner);
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ ...matrix, createdBy: ownerId });
  });

  it('requires a token', async () => {
    expect((await request(app).post('/movies').send(matrix)).status).toBe(401);
  });

  it('rejects invalid data with 400', async () => {
    expect((await create(owner, { title: 'No year' })).status).toBe(400);
  });
});

describe('GET /movies', () => {
  beforeEach(async () => {
    await create(owner, matrix);
    await create(owner, heat);
  });

  it('lists all movies without a token', async () => {
    const res = await request(app).get('/movies');
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(2);
  });

  it('searches by title', async () => {
    const res = await request(app).get('/movies?title=matrix');
    expect(res.body.map((m: any) => m.title)).toEqual(['The Matrix']);
  });

  it('searches by actor and year', async () => {
    const res = await request(app).get('/movies?actor=pacino&year=1995');
    expect(res.body.map((m: any) => m.title)).toEqual(['Heat']);
  });
});

describe('GET /movies/:id', () => {
  it('returns the movie details', async () => {
    const { body } = await create(owner);
    const res = await request(app).get(`/movies/${body._id}`);
    expect(res.status).toBe(200);
    expect(res.body.title).toBe('The Matrix');
  });

  it('returns 404 for a missing movie', async () => {
    expect((await request(app).get('/movies/000000000000000000000000')).status).toBe(404);
  });

  it('returns 400 for a malformed id', async () => {
    expect((await request(app).get('/movies/not-an-id')).status).toBe(400);
  });
});

describe('PUT /movies/:id', () => {
  it('lets the creator edit the movie', async () => {
    const { body } = await create(owner);
    const res = await request(app).put(`/movies/${body._id}`).set('Authorization', `Bearer ${owner}`).send({ year: 2000 });
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ year: 2000, title: 'The Matrix' });
  });

  it('does not let the client change createdBy', async () => {
    const { body } = await create(owner);
    const res = await request(app).put(`/movies/${body._id}`).set('Authorization', `Bearer ${owner}`)
      .send({ createdBy: '000000000000000000000000' });
    expect(res.body.createdBy).toBe(ownerId);
  });

  it('validates the update', async () => {
    const { body } = await create(owner);
    const res = await request(app).put(`/movies/${body._id}`).set('Authorization', `Bearer ${owner}`).send({ year: 'soon' });
    expect(res.status).toBe(400);
  });

  it('forbids other users with 403', async () => {
    const { body } = await create(owner);
    const res = await request(app).put(`/movies/${body._id}`).set('Authorization', `Bearer ${other}`).send({ year: 2000 });
    expect(res.status).toBe(403);
  });

  it('lets an admin edit any movie', async () => {
    const { body } = await create(owner);
    const res = await request(app).put(`/movies/${body._id}`).set('Authorization', `Bearer ${admin}`).send({ year: 2000 });
    expect(res.status).toBe(200);
  });
});

describe('DELETE /movies/:id', () => {
  it('lets the creator delete the movie', async () => {
    const { body } = await create(owner);
    const res = await request(app).delete(`/movies/${body._id}`).set('Authorization', `Bearer ${owner}`);
    expect(res.status).toBe(204);
    expect((await request(app).get(`/movies/${body._id}`)).status).toBe(404);
  });

  it('forbids other users with 403', async () => {
    const { body } = await create(owner);
    expect((await request(app).delete(`/movies/${body._id}`).set('Authorization', `Bearer ${other}`)).status).toBe(403);
  });

  it('returns 404 for a missing movie', async () => {
    const res = await request(app).delete('/movies/000000000000000000000000').set('Authorization', `Bearer ${admin}`);
    expect(res.status).toBe(404);
  });
});
