import request from 'supertest';
import app from '../../src/app';
import { connectDb, clearDb, closeDb } from '../db';
import { login } from '../helpers';

beforeAll(connectDb);
afterAll(closeDb);

let admin: string, owner: string, other: string, movieId: string;
beforeEach(async () => {
  await clearDb();
  admin = (await login('admin')).token;
  owner = (await login('owner')).token;
  other = (await login('other')).token;
  const res = await request(app).post('/movies').set('Authorization', `Bearer ${admin}`)
    .send({ title: 'Up', year: 2009, genre: 'Animation', director: 'Pete Docter' });
  movieId = res.body._id;
});

const post = (token: string, body: object = { rating: 8, text: 'Lovely' }, id = movieId) =>
  request(app).post(`/movies/${id}/reviews`).set('Authorization', `Bearer ${token}`).send(body);

describe('POST /movies/:movieId/reviews', () => {
  it('adds a review by the logged-in user', async () => {
    const res = await post(owner);
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ rating: 8, text: 'Lovely', movie: movieId });
  });

  it('requires a token', async () => {
    expect((await request(app).post(`/movies/${movieId}/reviews`).send({ rating: 8, text: 'x' })).status).toBe(401);
  });

  it('rejects a rating outside 1-10 with 400', async () => {
    expect((await post(owner, { rating: 11, text: 'x' })).status).toBe(400);
  });

  it('rejects a second review of the same movie with 409', async () => {
    await post(owner);
    expect((await post(owner, { rating: 2, text: 'changed my mind' })).status).toBe(409);
  });

  it('returns 404 for a missing movie', async () => {
    expect((await post(owner, undefined, '000000000000000000000000')).status).toBe(404);
  });
});

describe('GET reviews', () => {
  it('lists the reviews of a movie with the author name, no token needed', async () => {
    await post(owner);
    await post(other, { rating: 4, text: 'Meh' });
    const res = await request(app).get(`/movies/${movieId}/reviews`);
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(2);
    expect(res.body[0].user.username).toEqual(expect.any(String));
  });

  it('shows a single review', async () => {
    const { body } = await post(owner);
    const res = await request(app).get(`/reviews/${body._id}`);
    expect(res.status).toBe(200);
    expect(res.body.text).toBe('Lovely');
  });

  it('returns 404 for a missing review', async () => {
    expect((await request(app).get('/reviews/000000000000000000000000')).status).toBe(404);
  });
});

describe('PUT /reviews/:id', () => {
  it('lets the author edit rating and text', async () => {
    const { body } = await post(owner);
    const res = await request(app).put(`/reviews/${body._id}`).set('Authorization', `Bearer ${owner}`)
      .send({ rating: 9, text: 'Even better' });
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ rating: 9, text: 'Even better' });
  });

  it('forbids other users with 403', async () => {
    const { body } = await post(owner);
    const res = await request(app).put(`/reviews/${body._id}`).set('Authorization', `Bearer ${other}`).send({ rating: 1 });
    expect(res.status).toBe(403);
  });

  it('validates the new rating', async () => {
    const { body } = await post(owner);
    const res = await request(app).put(`/reviews/${body._id}`).set('Authorization', `Bearer ${owner}`).send({ rating: 0 });
    expect(res.status).toBe(400);
  });
});

describe('DELETE /reviews/:id', () => {
  it('lets the author delete the review', async () => {
    const { body } = await post(owner);
    expect((await request(app).delete(`/reviews/${body._id}`).set('Authorization', `Bearer ${owner}`)).status).toBe(204);
    expect((await request(app).get(`/reviews/${body._id}`)).status).toBe(404);
  });

  it('lets an admin delete any review', async () => {
    const { body } = await post(owner);
    expect((await request(app).delete(`/reviews/${body._id}`).set('Authorization', `Bearer ${admin}`)).status).toBe(204);
  });

  it('forbids other users with 403', async () => {
    const { body } = await post(owner);
    expect((await request(app).delete(`/reviews/${body._id}`).set('Authorization', `Bearer ${other}`)).status).toBe(403);
  });
});

describe('movie rating', () => {
  it('shows the review count and average rating in the movie details', async () => {
    await post(owner, { rating: 8, text: 'a' });
    await post(other, { rating: 5, text: 'b' });
    const res = await request(app).get(`/movies/${movieId}`);
    expect(res.body).toMatchObject({ title: 'Up', reviewCount: 2, averageRating: 6.5 });
  });

  it('shows 0 reviews and a null average before any review', async () => {
    const res = await request(app).get(`/movies/${movieId}`);
    expect(res.body).toMatchObject({ reviewCount: 0, averageRating: null });
  });

  it('deletes the reviews of a deleted movie', async () => {
    const { body } = await post(owner);
    await request(app).delete(`/movies/${movieId}`).set('Authorization', `Bearer ${admin}`);
    expect((await request(app).get(`/reviews/${body._id}`)).status).toBe(404);
  });
});
