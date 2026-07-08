import { Router } from 'express';
import { authRouter } from './auth.routes.js';
import { chatRouter } from './chat.routes.js';
import { profileRouter } from './profile.routes.js';
import { reportsRouter } from './reports.routes.js';
import { schemesRouter } from './schemes.routes.js';

export const apiRouter = Router();

apiRouter.get('/health', (_req, res) => {
  res.json({ success: true, message: 'AWAAZ AI API is healthy' });
});

apiRouter.use('/auth', authRouter);
apiRouter.use('/chat', chatRouter);
apiRouter.use('/profile', profileRouter);
apiRouter.use('/schemes', schemesRouter);
apiRouter.use('/reports', reportsRouter);
