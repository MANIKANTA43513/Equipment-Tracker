import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { HttpError } from './errors.js';

export const verifyToken = (token) => jwt.verify(token, env.jwtSecret, { algorithms: ['HS256'] });

export function requireAuth(req, res, next) {
  try {
    verifyToken(req.headers.authorization?.replace('Bearer ', ''));
    next();
  } catch {
    next(new HttpError(401, 'Please sign in again'));
  }
}
