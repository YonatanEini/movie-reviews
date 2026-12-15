import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import { listMovies, getMovie, createMovie, updateMovie, deleteMovie } from '../controllers/movies';

const router = Router();

/**
 * @openapi
 * /movies:
 *   get:
 *     tags: [Movies]
 *     summary: List / search movies (text filters are partial and case-insensitive)
 *     parameters:
 *       - { name: title, in: query, schema: { type: string } }
 *       - { name: genre, in: query, schema: { type: string } }
 *       - { name: director, in: query, schema: { type: string } }
 *       - { name: actor, in: query, schema: { type: string } }
 *       - { name: year, in: query, schema: { type: integer } }
 *     responses:
 *       200: { description: OK, content: { application/json: { schema: { type: array, items: { $ref: '#/components/schemas/Movie' } } } } }
 *   post:
 *     tags: [Movies]
 *     summary: Add a movie (the logged-in user is stored as createdBy)
 *     security: [{ bearerAuth: [] }]
 *     requestBody: { required: true, content: { application/json: { schema: { $ref: '#/components/schemas/MovieInput' } } } }
 *     responses:
 *       201: { description: Created, content: { application/json: { schema: { $ref: '#/components/schemas/Movie' } } } }
 *       400: { $ref: '#/components/responses/BadRequest' }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 */
router.get('/', listMovies);
router.post('/', authenticate, createMovie);

/**
 * @openapi
 * /movies/{id}:
 *   get:
 *     tags: [Movies]
 *     summary: Movie details with review count and average rating
 *     parameters: [{ $ref: '#/components/parameters/id' }]
 *     responses:
 *       200: { description: OK, content: { application/json: { schema: { $ref: '#/components/schemas/MovieDetails' } } } }
 *       400: { $ref: '#/components/responses/BadRequest' }
 *       404: { $ref: '#/components/responses/NotFound' }
 *   put:
 *     tags: [Movies]
 *     summary: Edit a movie (creator or admin). Send only the fields to change.
 *     security: [{ bearerAuth: [] }]
 *     parameters: [{ $ref: '#/components/parameters/id' }]
 *     requestBody: { required: true, content: { application/json: { schema: { $ref: '#/components/schemas/MovieInput' } } } }
 *     responses:
 *       200: { description: Updated, content: { application/json: { schema: { $ref: '#/components/schemas/Movie' } } } }
 *       400: { $ref: '#/components/responses/BadRequest' }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       403: { $ref: '#/components/responses/Forbidden' }
 *       404: { $ref: '#/components/responses/NotFound' }
 *   delete:
 *     tags: [Movies]
 *     summary: Delete a movie and its reviews (creator or admin)
 *     security: [{ bearerAuth: [] }]
 *     parameters: [{ $ref: '#/components/parameters/id' }]
 *     responses:
 *       204: { description: Deleted }
 *       400: { $ref: '#/components/responses/BadRequest' }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       403: { $ref: '#/components/responses/Forbidden' }
 *       404: { $ref: '#/components/responses/NotFound' }
 */
router.get('/:id', getMovie);
router.put('/:id', authenticate, updateMovie);
router.delete('/:id', authenticate, deleteMovie);

export default router;
