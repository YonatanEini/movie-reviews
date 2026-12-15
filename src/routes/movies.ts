import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import { listMovies, getMovie, createMovie, updateMovie, deleteMovie } from '../controllers/movies';

const router = Router();
router.get('/', listMovies);
router.get('/:id', getMovie);
router.post('/', authenticate, createMovie);
router.put('/:id', authenticate, updateMovie);
router.delete('/:id', authenticate, deleteMovie);

export default router;
