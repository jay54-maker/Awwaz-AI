import { Router } from 'express';
import { getProfile, profileHealth, saveProfile } from '../controllers/profile.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';

export const profileRouter = Router();

profileRouter.get('/health', requireAuth, profileHealth);
profileRouter.get('/', requireAuth, getProfile);
profileRouter.put('/', requireAuth, saveProfile);
