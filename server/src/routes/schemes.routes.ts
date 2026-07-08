import { Router } from 'express';
import { explainScheme, getSchemes, schemesHealth } from '../controllers/schemes.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';

export const schemesRouter = Router();

schemesRouter.get('/health', requireAuth, schemesHealth);
schemesRouter.get('/', requireAuth, getSchemes);
schemesRouter.get('/:slug/explain', requireAuth, explainScheme);
