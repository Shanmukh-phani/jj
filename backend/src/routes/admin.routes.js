import { Router } from 'express';
import {
  createCategory,
  deleteCategory,
  getAdminCategory,
  listAdminCategories,
  updateCategory,
} from '../controllers/category.controller.js';
import { getDashboard } from '../controllers/dashboard.controller.js';
import {
  deleteEnquiry,
  getEnquiry,
  listEnquiries,
  updateEnquiry,
} from '../controllers/enquiry.controller.js';
import {
  createProject,
  deleteProject,
  getAdminProject,
  listAdminProjects,
  updateProject,
} from '../controllers/project.controller.js';
import {
  deleteUploadedImage,
  deleteUploadedVideo,
  uploadProjectImages,
  uploadVideo,
} from '../controllers/upload.controller.js';
import {
  deleteGeneration,
  downloadGeneration,
  generateConcept,
  getOptions as getAiVisualizerOptions,
  listGenerations,
  saveCustomizerPreview,
} from '../controllers/aiVisualizer.controller.js';
import {
  createSession,
  editSession,
  getSession,
  getStudioOptions,
  listSessions,
  setActiveVersion,
} from '../controllers/aiStudio.controller.js';
import { aiVisualizerImageUpload, projectImageUpload, videoFileUpload } from '../middleware/upload.js';
import { idParamValidator } from '../validators/common.validators.js';
import {
  createVideo,
  deleteVideo,
  getAdminVideo,
  listAdminVideos,
  reorderVideos,
  updateVideo,
} from '../controllers/video.controller.js';
import {
  createService,
  deleteService,
  getAdminService,
  listAdminServices,
  updateService,
} from '../controllers/service.controller.js';
import {
  getAdminSettings,
  replaceSettings,
  resetSettings,
  updateSettings,
} from '../controllers/settings.controller.js';
import {
  createTestimonial,
  deleteTestimonial,
  getAdminTestimonial,
  listAdminTestimonials,
  updateTestimonial,
} from '../controllers/testimonial.controller.js';
import {
  createGalleryItem,
  createGalleryItemsBulk,
  deleteGalleryItem,
  getAdminGalleryItem,
  listAdminGallery,
  updateGalleryItem,
} from '../controllers/gallery.controller.js';
import {
  createDesign,
  deleteDesign,
  getAdminDesign,
  getDesignMeta,
  listAdminDesigns,
  updateDesign,
} from '../controllers/design.controller.js';
import { protect, requireRole } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validateRequest.js';
import {
  createDesignValidators,
  designIdValidators,
  listDesignValidators,
  updateDesignValidators,
} from '../validators/design.validators.js';
import {
  categoryIdValidators,
  createCategoryValidators,
  listCategoryValidators,
  updateCategoryValidators,
} from '../validators/category.validators.js';
import {
  enquiryIdValidators,
  listEnquiryValidators,
  updateEnquiryValidators,
} from '../validators/enquiry.validators.js';
import {
  createProjectValidators,
  deleteImageValidators,
  listProjectValidators,
  projectIdValidators,
  updateProjectValidators,
} from '../validators/project.validators.js';
import {
  createServiceValidators,
  listServiceValidators,
  serviceIdValidators,
  updateServiceValidators,
} from '../validators/service.validators.js';
import { updateSettingsValidators } from '../validators/settings.validators.js';
import {
  createTestimonialValidators,
  listTestimonialValidators,
  testimonialIdValidators,
  updateTestimonialValidators,
} from '../validators/testimonial.validators.js';
import {
  createGalleryBulkValidators,
  createGalleryValidators,
  galleryIdValidators,
  listGalleryValidators,
  updateGalleryValidators,
} from '../validators/gallery.validators.js';
import {
  createVideoValidators,
  listVideoValidators,
  reorderVideoValidators,
  updateVideoValidators,
  videoIdValidators,
} from '../validators/video.validators.js';

const router = Router();

router.use(protect);
router.use(requireRole('admin'));

router.get('/dashboard', getDashboard);

router.get('/ai/visualizer/options', getAiVisualizerOptions);
router.post('/ai/visualizer/generate', aiVisualizerImageUpload, generateConcept);
router.get('/ai/visualizer/generations', listGenerations);
router.get(
  '/ai/visualizer/generations/:id/download',
  validateRequest(idParamValidator),
  downloadGeneration,
);
router.delete(
  '/ai/visualizer/generations/:id',
  validateRequest(idParamValidator),
  deleteGeneration,
);
router.post('/ai/visualizer/previews', saveCustomizerPreview);

router.get('/ai/studio/options', getStudioOptions);
router.get('/ai/studio/sessions', listSessions);
router.get('/ai/studio/sessions/:id', validateRequest(idParamValidator), getSession);
router.post('/ai/studio/sessions', aiVisualizerImageUpload, createSession);
router.post('/ai/studio/sessions/:id/edit', validateRequest(idParamValidator), editSession);
router.post(
  '/ai/studio/sessions/:id/active-version',
  validateRequest(idParamValidator),
  setActiveVersion,
);

router.get('/categories', validateRequest(listCategoryValidators), listAdminCategories);
router.get('/categories/:id', validateRequest(categoryIdValidators), getAdminCategory);
router.post('/categories', validateRequest(createCategoryValidators), createCategory);
router.patch('/categories/:id', validateRequest(updateCategoryValidators), updateCategory);
router.delete('/categories/:id', validateRequest(categoryIdValidators), deleteCategory);

router.post('/uploads/images', projectImageUpload, uploadProjectImages);
router.delete('/uploads/images', validateRequest(deleteImageValidators), deleteUploadedImage);
router.post('/uploads/videos', videoFileUpload, uploadVideo);
router.delete('/uploads/videos', validateRequest(deleteImageValidators), deleteUploadedVideo);

router.get('/projects', validateRequest(listProjectValidators), listAdminProjects);
router.get('/projects/:id', validateRequest(projectIdValidators), getAdminProject);
router.post('/projects', validateRequest(createProjectValidators), createProject);
router.patch('/projects/:id', validateRequest(updateProjectValidators), updateProject);
router.delete('/projects/:id', validateRequest(projectIdValidators), deleteProject);

router.get('/services', validateRequest(listServiceValidators), listAdminServices);
router.get('/services/:id', validateRequest(serviceIdValidators), getAdminService);
router.post('/services', validateRequest(createServiceValidators), createService);
router.patch('/services/:id', validateRequest(updateServiceValidators), updateService);
router.delete('/services/:id', validateRequest(serviceIdValidators), deleteService);

router.get('/testimonials', validateRequest(listTestimonialValidators), listAdminTestimonials);
router.get('/testimonials/:id', validateRequest(testimonialIdValidators), getAdminTestimonial);
router.post('/testimonials', validateRequest(createTestimonialValidators), createTestimonial);
router.patch('/testimonials/:id', validateRequest(updateTestimonialValidators), updateTestimonial);
router.delete('/testimonials/:id', validateRequest(testimonialIdValidators), deleteTestimonial);

router.get('/gallery', validateRequest(listGalleryValidators), listAdminGallery);
router.get('/gallery/:id', validateRequest(galleryIdValidators), getAdminGalleryItem);
router.post('/gallery', validateRequest(createGalleryValidators), createGalleryItem);
router.post('/gallery/bulk', validateRequest(createGalleryBulkValidators), createGalleryItemsBulk);
router.patch('/gallery/:id', validateRequest(updateGalleryValidators), updateGalleryItem);
router.delete('/gallery/:id', validateRequest(galleryIdValidators), deleteGalleryItem);

router.get('/designs/meta', getDesignMeta);
router.get('/designs', validateRequest(listDesignValidators), listAdminDesigns);
router.get('/designs/:id', validateRequest(designIdValidators), getAdminDesign);
router.post('/designs', validateRequest(createDesignValidators), createDesign);
router.patch('/designs/:id', validateRequest(updateDesignValidators), updateDesign);
router.delete('/designs/:id', validateRequest(designIdValidators), deleteDesign);

router.get('/videos', validateRequest(listVideoValidators), listAdminVideos);
router.get('/videos/:id', validateRequest(videoIdValidators), getAdminVideo);
router.post('/videos', validateRequest(createVideoValidators), createVideo);
router.post('/videos/reorder', validateRequest(reorderVideoValidators), reorderVideos);
router.patch('/videos/:id', validateRequest(updateVideoValidators), updateVideo);
router.delete('/videos/:id', validateRequest(videoIdValidators), deleteVideo);

router.get('/enquiries', validateRequest(listEnquiryValidators), listEnquiries);
router.get('/enquiries/:id', validateRequest(enquiryIdValidators), getEnquiry);
router.patch('/enquiries/:id', validateRequest(updateEnquiryValidators), updateEnquiry);
router.delete('/enquiries/:id', validateRequest(enquiryIdValidators), deleteEnquiry);

router.get('/settings', getAdminSettings);
router.patch('/settings', validateRequest(updateSettingsValidators), updateSettings);
router.put('/settings', validateRequest(updateSettingsValidators), replaceSettings);
router.delete('/settings', resetSettings);

export default router;
