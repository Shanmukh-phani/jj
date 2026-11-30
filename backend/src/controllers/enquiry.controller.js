import * as enquiryService from '../services/enquiry.service.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const createEnquiry = asyncHandler(async (req, res) => {
  const enquiry = await enquiryService.createEnquiry(req.body);
  res.status(201).json(
    new ApiResponse(201, { id: enquiry._id }, 'Thank you. Your enquiry has been received.'),
  );
});

export const listEnquiries = asyncHandler(async (req, res) => {
  const data = await enquiryService.listEnquiries({ query: req.query });
  res.status(200).json(new ApiResponse(200, data, 'Enquiries retrieved'));
});

export const getEnquiry = asyncHandler(async (req, res) => {
  const data = await enquiryService.getEnquiryById(req.params.id);
  res.status(200).json(new ApiResponse(200, data, 'Enquiry retrieved'));
});

export const updateEnquiry = asyncHandler(async (req, res) => {
  const data = await enquiryService.updateEnquiry(req.params.id, req.body);
  res.status(200).json(new ApiResponse(200, data, 'Enquiry updated'));
});

export const deleteEnquiry = asyncHandler(async (req, res) => {
  await enquiryService.deleteEnquiry(req.params.id);
  res.status(200).json(new ApiResponse(200, null, 'Enquiry deleted'));
});
