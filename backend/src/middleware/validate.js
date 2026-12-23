import mongoose from 'mongoose';
import { STATUSES } from '../models/Equipment.js';
import { HttpError } from './errors.js';

// Keeps only the listed fields, and requires each one to be a non-empty string.
export const requireFields = (fields) => (req, res, next) => {
  const clean = {};
  for (const field of fields) {
    const value = req.body?.[field];
    if (typeof value !== 'string' || !value.trim()) {
      return next(new HttpError(400, `${field} is required`));
    }
    clean[field] = field === 'password' ? value : value.trim();
  }
  if (clean.status && !STATUSES.includes(clean.status)) {
    return next(new HttpError(400, `status must be one of: ${STATUSES.join(', ')}`));
  }
  req.body = clean;
  next();
};

// Optional on edits: the updatedAt value the client started from.
export const readVersion = (req, res, next) => {
  req.version = req.body?.updatedAt;
  const valid = req.version === undefined || !Number.isNaN(Date.parse(req.version));
  next(valid ? undefined : new HttpError(400, 'updatedAt must be a date'));
};

export const validateId = (req, res, next) =>
  next(mongoose.isValidObjectId(req.params.id) ? undefined : new HttpError(400, 'Invalid id'));
