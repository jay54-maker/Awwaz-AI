import type { RequestHandler } from 'express';
import { Profile } from '../models/profile.model.js';
import type { AuthenticatedRequest } from '../middleware/auth.middleware.js';
import { HttpError } from '../utils/httpError.js';

export const profileHealth: RequestHandler = (_req, res) => {
  res.json({ success: true, message: 'Profile route ready' });
};

export const getProfile: RequestHandler = async (req: AuthenticatedRequest, res, next) => {
  try {
    const profile = await Profile.findOne({ user: req.user?.id }).lean();
    res.json({ success: true, message: 'Profile loaded', data: profile });
  } catch (error) {
    next(error);
  }
};

export const saveProfile: RequestHandler = async (req: AuthenticatedRequest, res, next) => {
  try {
    const data = req.body as Record<string, unknown>;
    if (!req.user?.id) {
      throw new HttpError(401, 'Unauthorized');
    }
    const profile = await Profile.findOneAndUpdate(
      { user: req.user.id },
      { ...data, user: req.user.id },
      { new: true, upsert: true, setDefaultsOnInsert: true },
    ).lean();
    res.json({ success: true, message: 'Profile saved', data: profile });
  } catch (error) {
    next(error);
  }
};
