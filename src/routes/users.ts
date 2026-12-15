import { Router } from 'express';
import { authenticate, requireAdmin } from '../middleware/auth';
import { me, listUsers, setRole } from '../controllers/users';

const router = Router();
router.get('/me', authenticate, me);
router.get('/', authenticate, requireAdmin, listUsers);
router.patch('/:id/role', authenticate, requireAdmin, setRole);

export default router;
