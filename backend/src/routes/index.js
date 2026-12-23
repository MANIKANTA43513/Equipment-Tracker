import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { login } from '../controllers/authController.js';
import { create, list, remove, update } from '../controllers/equipmentController.js';
import { requireAuth } from '../middleware/auth.js';
import { readVersion, requireFields, validateId } from '../middleware/validate.js';

const fields = requireFields(['name', 'type', 'status']);

// Slows password guessing: 10 failed logins per address in 15 minutes.
const loginLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
  message: { message: 'Too many failed attempts. Try again in 15 minutes.' },
});

export const router = Router();
router.post('/auth/login', loginLimit, requireFields(['username', 'password']), login);
router.use('/equipment', requireAuth);
router.route('/equipment').get(list).post(fields, create);
router.route('/equipment/:id').put(validateId, readVersion, fields, update).delete(validateId, remove);
router.patch('/equipment/:id/status', validateId, requireFields(['status']), update);
