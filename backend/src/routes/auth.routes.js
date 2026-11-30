import { Router } from 'express';
import {
  changePassword,
  login,
  logout,
  me,
} from '../controllers/auth.controller.js';
import { protect } from '../middleware/auth.js';
import { loginRateLimiter } from '../middleware/rateLimit.js';
import { validateRequest } from '../middleware/validateRequest.js';
import {
  changePasswordValidators,
  loginValidators,
} from '../validators/auth.validators.js';

const router = Router();

router.post('/login', loginRateLimiter, validateRequest(loginValidators), login);
router.post('/logout', logout);
router.get('/me', protect, me);
router.post(
  '/change-password',
  protect,
  validateRequest(changePasswordValidators),
  changePassword,
);

export default router;
