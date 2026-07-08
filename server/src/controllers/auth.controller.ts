import type { RequestHandler } from 'express';
import { User } from '../models/user.model.js';
import { signAccessToken } from '../services/token.service.js';
import { HttpError } from '../utils/httpError.js';
import type { AuthenticatedRequest } from '../middleware/auth.middleware.js';

export const signup: RequestHandler = async (req, res, next) => {
  try {
    const { name, email, password } = req.body as { name?: string; email?: string; password?: string };

    if (!name || !email || !password) {
      throw new HttpError(400, 'Name, email, and password are required');
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      throw new HttpError(409, 'Email is already registered');
    }

    const user = await User.create({ name, email, password });
    const token = signAccessToken({ sub: user.id, email: user.email });

    res.status(201).json({
      success: true,
      message: 'Signup successful',
      data: { token, user: { name: user.name, email: user.email } },
    });
  } catch (error) {
    next(error);
  }
};

export const login: RequestHandler = async (req, res, next) => {
  try {
    const { email, password } = req.body as { email?: string; password?: string };

    if (!email || !password) {
      throw new HttpError(400, 'Email and password are required');
    }

    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.comparePassword(password))) {
      throw new HttpError(401, 'Invalid credentials');
    }

    const token = signAccessToken({ sub: user.id, email: user.email });
    res.json({
      success: true,
      message: 'Login successful',
      data: { token, user: { name: user.name, email: user.email } },
    });
  } catch (error) {
    next(error);
  }
};

export const getCurrentUser: RequestHandler = async (req: AuthenticatedRequest, res, next) => {
  try {
    const user = await User.findById(req.user?.id).select('name email');
    if (!user) {
      throw new HttpError(404, 'Authenticated user not found');
    }

    res.json({
      success: true,
      message: 'Current user loaded',
      data: { user: { name: user.name, email: user.email } },
    });
  } catch (error) {
    next(error);
  }
};

export const logout: RequestHandler = async (_req, res) => {
  res.json({ success: true, message: 'Logout successful' });
};
