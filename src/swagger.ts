import path from 'path';
import swaggerJsdoc from 'swagger-jsdoc';

const id = { type: 'string', example: '665f1c2e9b1e8a0012345678' };

export default swaggerJsdoc({
  definition: {
    openapi: '3.0.3',
    info: { title: 'Movie Reviews API', version: '1.0.0', description: 'Assignment 1 - movies, reviews, ratings and users. Log in, then click **Authorize** and paste the token.' },
    components: {
      securitySchemes: { bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' } },
      parameters: {
        id: { name: 'id', in: 'path', required: true, schema: id },
        movieId: { name: 'movieId', in: 'path', required: true, schema: id },
      },
      responses: {
        BadRequest: { description: 'Invalid data or id', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
        Unauthorized: { description: 'Missing or invalid token', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
        Forbidden: { description: 'Not the owner and not an admin', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
        NotFound: { description: 'Not found', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
      },
      schemas: {
        Error: { type: 'object', properties: { message: { type: 'string' } } },
        User: {
          type: 'object',
          properties: { _id: id, username: { type: 'string' }, email: { type: 'string' }, role: { type: 'string', enum: ['user', 'admin'] } },
        },
        MovieInput: {
          type: 'object',
          required: ['title', 'year', 'genre', 'director'],
          properties: {
            title: { type: 'string', example: 'The Matrix' },
            year: { type: 'integer', minimum: 1888, example: 1999 },
            genre: { type: 'string', example: 'Sci-Fi' },
            director: { type: 'string', example: 'Lana Wachowski' },
            actors: { type: 'array', items: { type: 'string' }, example: ['Keanu Reeves', 'Carrie-Anne Moss'] },
            description: { type: 'string', example: 'A hacker learns the truth about reality.' },
          },
        },
        Movie: {
          allOf: [
            { $ref: '#/components/schemas/MovieInput' },
            { type: 'object', properties: { _id: id, createdBy: id, createdAt: { type: 'string' }, updatedAt: { type: 'string' } } },
          ],
        },
        MovieDetails: {
          allOf: [
            { $ref: '#/components/schemas/Movie' },
            { type: 'object', properties: { reviewCount: { type: 'integer', example: 2 }, averageRating: { type: 'number', nullable: true, example: 7.5 } } },
          ],
        },
        ReviewInput: {
          type: 'object',
          required: ['rating', 'text'],
          properties: { rating: { type: 'integer', minimum: 1, maximum: 10, example: 8 }, text: { type: 'string', maxLength: 2000, example: 'Great movie!' } },
        },
        Review: {
          allOf: [
            { $ref: '#/components/schemas/ReviewInput' },
            { type: 'object', properties: { _id: id, movie: id, user: { oneOf: [id, { type: 'object', properties: { _id: id, username: { type: 'string' } } }] }, createdAt: { type: 'string' } } },
          ],
        },
      },
    },
  },
  // .ts in dev/tests, .js after `npm run build`; glob needs forward slashes on Windows
  apis: [path.join(__dirname, 'routes/*.{ts,js}').replace(/\\/g, '/')],
});
