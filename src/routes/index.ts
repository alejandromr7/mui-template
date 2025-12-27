import { Router, Request, Response } from 'express';
import userRoutes from './userRoutes';
import roleRoutes from './roleRoutes';

const router = Router();

// Health check
router.get('/health', (_req: Request, res: Response) => {
  res.json({ status: 'ok' });
});

// API routes
router.use('/api/users', userRoutes);
router.use('/api/roles', roleRoutes);

export default router;
