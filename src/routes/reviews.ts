import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import { listReviews, getReview, createReview, updateReview, deleteReview } from '../controllers/reviews';

const router = Router();
router.get('/movies/:movieId/reviews', listReviews);
router.post('/movies/:movieId/reviews', authenticate, createReview);
router.get('/reviews/:id', getReview);
router.put('/reviews/:id', authenticate, updateReview);
router.delete('/reviews/:id', authenticate, deleteReview);

export default router;
