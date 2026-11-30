import { Router } from 'express';
import { listPublicCategories } from '../controllers/category.controller.js';
import { getPublicContent } from '../controllers/content.controller.js';
import { createEnquiry } from '../controllers/enquiry.controller.js';
import {
  getPublicProjectBySlug,
  listPublicProjects,
} from '../controllers/project.controller.js';
import {
  getPublicServiceBySlug,
  listPublicServices,
} from '../controllers/service.controller.js';
import { getPublicSettings } from '../controllers/settings.controller.js';
import { listPublicTestimonials } from '../controllers/testimonial.controller.js';
import {
  listPublicGallery,
  listPublicGalleryCategories,
} from '../controllers/gallery.controller.js';
import {
  listPublicVideoCategories,
  listPublicVideos,
} from '../controllers/video.controller.js';
import {
  getDesignMeta,
  getPublicDesignBySlug,
  listPublicDesigns,
} from '../controllers/design.controller.js';
import {
  downloadPublicGeneration,
  saveCustomizerPreview,
} from '../controllers/aiVisualizer.controller.js';
import { enquiryRateLimiter } from '../middleware/rateLimit.js';
import { validateRequest } from '../middleware/validateRequest.js';
import { listCategoryValidators } from '../validators/category.validators.js';
import { createEnquiryValidators } from '../validators/enquiry.validators.js';
import {
  listProjectValidators,
  projectSlugValidators,
} from '../validators/project.validators.js';
import {
  listServiceValidators,
  serviceSlugValidators,
} from '../validators/service.validators.js';
import { listTestimonialValidators } from '../validators/testimonial.validators.js';
import { listGalleryValidators } from '../validators/gallery.validators.js';
import { listVideoValidators } from '../validators/video.validators.js';
import {
  designSlugValidators,
  listDesignValidators,
} from '../validators/design.validators.js';
import { idParamValidator } from '../validators/common.validators.js';

const router = Router();

router.get('/content', getPublicContent);
router.get('/settings', getPublicSettings);

router.get('/categories', validateRequest(listCategoryValidators), listPublicCategories);

router.get('/designs/meta', getDesignMeta);
router.get('/designs', validateRequest(listDesignValidators), listPublicDesigns);
router.get('/designs/:slug', validateRequest(designSlugValidators), getPublicDesignBySlug);

router.get('/projects', validateRequest(listProjectValidators), listPublicProjects);
router.get('/projects/:slug', validateRequest(projectSlugValidators), getPublicProjectBySlug);

router.get('/services', validateRequest(listServiceValidators), listPublicServices);
router.get('/services/:slug', validateRequest(serviceSlugValidators), getPublicServiceBySlug);

router.get('/testimonials', validateRequest(listTestimonialValidators), listPublicTestimonials);

router.get('/gallery', validateRequest(listGalleryValidators), listPublicGallery);
router.get('/gallery/categories', listPublicGalleryCategories);

router.get('/videos', validateRequest(listVideoValidators), listPublicVideos);
router.get('/videos/categories', listPublicVideoCategories);

router.post(
  '/enquiries',
  enquiryRateLimiter,
  validateRequest(createEnquiryValidators),
  createEnquiry,
);

router.post('/design-previews', enquiryRateLimiter, saveCustomizerPreview);
router.get(
  '/design-previews/:id/download',
  validateRequest(idParamValidator),
  downloadPublicGeneration,
);

export default router;
