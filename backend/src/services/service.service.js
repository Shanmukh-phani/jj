import { Service } from '../models/Service.js';
import { ApiError } from '../utils/ApiError.js';
import { buildPaginatedResult, getPagination } from '../utils/pagination.js';
import { buildSearchFilter, parseBoolean } from '../utils/query.js';
import { slugify } from '../utils/slugify.js';

export async function listServices({ query, publishedOnly = false } = {}) {
  const { page, limit, skip } = getPagination(query);
  const publishedFilter = parseBoolean(query.published ?? query.isPublished);
  const filter = {
    ...(publishedOnly ? { isPublished: true } : publishedFilter === undefined ? {} : { isPublished: publishedFilter }),
    ...buildSearchFilter(query.search, ['title', 'summary', 'description', 'slug']),
  };

  const [items, total] = await Promise.all([
    Service.find(filter).sort({ order: 1, createdAt: -1 }).skip(skip).limit(limit),
    Service.countDocuments(filter),
  ]);

  return buildPaginatedResult({ items, total, page, limit });
}

export async function getServiceById(id) {
  const service = await Service.findById(id);
  if (!service) throw new ApiError(404, 'Service not found');
  return service;
}

export async function getServiceBySlug(slug, { publishedOnly = false } = {}) {
  const service = await Service.findOne({
    slug: slugify(slug),
    ...(publishedOnly ? { isPublished: true } : {}),
  });
  if (!service) throw new ApiError(404, 'Service not found');
  return service;
}

export async function createService(payload) {
  return Service.create(payload);
}

export async function updateService(id, payload) {
  const service = await Service.findByIdAndUpdate(id, payload, {
    returnDocument: 'after',
    runValidators: true,
  });
  if (!service) throw new ApiError(404, 'Service not found');
  return service;
}

export async function deleteService(id) {
  const service = await Service.findByIdAndDelete(id);
  if (!service) throw new ApiError(404, 'Service not found');
  return service;
}
