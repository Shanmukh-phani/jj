import { Enquiry } from '../models/Enquiry.js';
import { ApiError } from '../utils/ApiError.js';
import { buildPaginatedResult, getPagination } from '../utils/pagination.js';
import { buildSearchFilter } from '../utils/query.js';

export async function createEnquiry(payload) {
  return Enquiry.create(payload);
}

export async function listEnquiries({ query } = {}) {
  const { page, limit, skip } = getPagination(query);
  const filter = {
    ...(query.status ? { status: query.status } : {}),
    ...buildSearchFilter(query.search, ['name', 'email', 'phone', 'location', 'requirements']),
  };

  const [items, total] = await Promise.all([
    Enquiry.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Enquiry.countDocuments(filter),
  ]);

  return buildPaginatedResult({ items, total, page, limit });
}

export async function getEnquiryById(id) {
  const enquiry = await Enquiry.findById(id);
  if (!enquiry) throw new ApiError(404, 'Enquiry not found');
  return enquiry;
}

export async function updateEnquiry(id, payload) {
  const enquiry = await Enquiry.findByIdAndUpdate(id, payload, {
    returnDocument: 'after',
    runValidators: true,
  });
  if (!enquiry) throw new ApiError(404, 'Enquiry not found');
  return enquiry;
}

export async function deleteEnquiry(id) {
  const enquiry = await Enquiry.findByIdAndDelete(id);
  if (!enquiry) throw new ApiError(404, 'Enquiry not found');
  return enquiry;
}
