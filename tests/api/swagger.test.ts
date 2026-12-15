import request from 'supertest';
import app from '../../src/app';

const endpoints = [
  'post /auth/register', 'post /auth/login',
  'get /users/me', 'get /users', 'patch /users/{id}/role',
  'get /movies', 'post /movies', 'get /movies/{id}', 'put /movies/{id}', 'delete /movies/{id}',
  'get /movies/{movieId}/reviews', 'post /movies/{movieId}/reviews',
  'get /reviews/{id}', 'put /reviews/{id}', 'delete /reviews/{id}',
];

describe('Swagger', () => {
  it('serves the Swagger UI at /api-docs', async () => {
    const res = await request(app).get('/api-docs/');
    expect(res.status).toBe(200);
    expect(res.text).toContain('swagger-ui');
  });

  it.each(endpoints)('documents %s', async (endpoint) => {
    const [method, path] = endpoint.split(' ');
    const { body } = await request(app).get('/api-docs.json');
    expect(body.paths?.[path]?.[method]?.responses).toBeDefined();
  });
});
