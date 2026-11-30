import { Router } from 'express';
import { createEnquiry } from '../controllers/enquiry.controller.js';
import { enquiryRateLimiter } from '../middleware/rateLimit.js';
import { validateRequest } from '../middleware/validateRequest.js';
import { createEnquiryValidators } from '../validators/enquiry.validators.js';
import adminRoutes from './admin.routes.js';
import authRoutes from './auth.routes.js';
import healthRoutes from './health.routes.js';
import publicRoutes from './public.routes.js';

const router = Router();

router.use('/health', healthRoutes);
router.use('/auth', authRoutes);
router.use('/public', publicRoutes);
router.use('/admin', adminRoutes);

// Backward-compatible public enquiry endpoint used by the current website form.
router.post(
  '/enquiries',
  enquiryRateLimiter,
  validateRequest(createEnquiryValidators),
  createEnquiry,
);

export default router;
