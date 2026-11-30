import { Testimonial } from '../models/Testimonial.js';
import { ApiError } from '../utils/ApiError.js';
import { buildPaginatedResult, getPagination } from '../utils/pagination.js';
import { buildSearchFilter, parseBoolean } from '../utils/query.js';

export async function listTestimonials({ query, publishedOnly = false } = {}) {
  const { page, limit, skip } = getPagination(query);
  const publishedFilter = parseBoolean(query.published ?? query.isPublished);
  const filter = {
    ...(publishedOnly ? { isPublished: true } : publishedFilter === undefined ? {} : { isPublished: publishedFilter }),
    ...buildSearchFilter(query.search, ['name', 'role', 'quote']),
  };

  const [items, total] = await Promise.all([
    Testimonial.find(filter).sort({ order: 1, createdAt: -1 }).skip(skip).limit(limit),
    Testimonial.countDocuments(filter),
  ]);

  return buildPaginatedResult({ items, total, page, limit });
}

export async function getTestimonialById(id) {
  const testimonial = await Testimonial.findById(id);
  if (!testimonial) throw new ApiError(404, 'Testimonial not found');
  return testimonial;
}

export async function createTestimonial(payload) {
  return Testimonial.create(payload);
}

export async function updateTestimonial(id, payload) {
  const testimonial = await Testimonial.findByIdAndUpdate(id, payload, {
    returnDocument: 'after',
    runValidators: true,
  });
  if (!testimonial) throw new ApiError(404, 'Testimonial not found');
  return testimonial;
}

export async function deleteTestimonial(id) {
  const testimonial = await Testimonial.findByIdAndDelete(id);
  if (!testimonial) throw new ApiError(404, 'Testimonial not found');
  return testimonial;
}
