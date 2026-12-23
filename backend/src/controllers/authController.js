import { createHash, timingSafeEqual } from 'node:crypto';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { HttpError } from '../middleware/errors.js';

const hash = (value) => createHash('sha256').update(String(value)).digest();
const matches = (given, expected) => timingSafeEqual(hash(given), hash(expected));

export function login(req, res) {
  const { username, password } = req.body;
  if (!matches(username, env.adminUsername) || !matches(password, env.adminPassword)) {
    throw new HttpError(401, 'Wrong username or password');
  }
  res.json({ token: jwt.sign({ sub: username }, env.jwtSecret, { expiresIn: '8h' }) });
}
