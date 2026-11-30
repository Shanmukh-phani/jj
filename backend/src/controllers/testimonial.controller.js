import * as testimonialService from '../services/testimonial.service.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const listPublicTestimonials = asyncHandler(async (req, res) => {
  const data = await testimonialService.listTestimonials({ query: req.query, publishedOnly: true });
  res.status(200).json(new ApiResponse(200, data, 'Testimonials retrieved'));
});

export const listAdminTestimonials = asyncHandler(async (req, res) => {
  const data = await testimonialService.listTestimonials({ query: req.query, publishedOnly: false });
  res.status(200).json(new ApiResponse(200, data, 'Testimonials retrieved'));
});

export const getAdminTestimonial = asyncHandler(async (req, res) => {
  const data = await testimonialService.getTestimonialById(req.params.id);
  res.status(200).json(new ApiResponse(200, data, 'Testimonial retrieved'));
});

export const createTestimonial = asyncHandler(async (req, res) => {
  const data = await testimonialService.createTestimonial(req.body);
  res.status(201).json(new ApiResponse(201, data, 'Testimonial created'));
});

export const updateTestimonial = asyncHandler(async (req, res) => {
  const data = await testimonialService.updateTestimonial(req.params.id, req.body);
  res.status(200).json(new ApiResponse(200, data, 'Testimonial updated'));
});

export const deleteTestimonial = asyncHandler(async (req, res) => {
  await testimonialService.deleteTestimonial(req.params.id);
  res.status(200).json(new ApiResponse(200, null, 'Testimonial deleted'));
});
