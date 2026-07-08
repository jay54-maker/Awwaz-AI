import jwt, { type SignOptions } from 'jsonwebtoken';
import { env } from '../config/env.js';

export function signAccessToken(payload: { sub: string; email: string }) {
  const options: SignOptions = { expiresIn: env.jwtExpiresIn as SignOptions['expiresIn'] };
  return jwt.sign(payload, env.jwtSecret, options);
}
