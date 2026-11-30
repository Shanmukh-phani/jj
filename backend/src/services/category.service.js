import { Category } from '../models/Category.js';
import { ApiError } from '../utils/ApiError.js';
import { buildPaginatedResult, getPagination } from '../utils/pagination.js';
import { buildSearchFilter, parseBoolean } from '../utils/query.js';
import { slugify } from '../utils/slugify.js';

export async function listCategories({ query, publishedOnly = false } = {}) {
  const { page, limit, skip } = getPagination(query);
  const publishedFilter = parseBoolean(query.published ?? query.isPublished);
  const filter = {
    ...(publishedOnly ? { isPublished: true } : publishedFilter === undefined ? {} : { isPublished: publishedFilter }),
    ...buildSearchFilter(query.search, ['name', 'description', 'slug']),
  };

  const [items, total] = await Promise.all([
    Category.find(filter).sort({ order: 1, name: 1 }).skip(skip).limit(limit),
    Category.countDocuments(filter),
  ]);

  return buildPaginatedResult({ items, total, page, limit });
}

export async function getCategoryById(id) {
  const category = await Category.findById(id);
  if (!category) throw new ApiError(404, 'Category not found');
  return category;
}

export async function getCategoryBySlug(slug, { publishedOnly = false } = {}) {
  const category = await Category.findOne({
    slug: slugify(slug),
    ...(publishedOnly ? { isPublished: true } : {}),
  });
  if (!category) throw new ApiError(404, 'Category not found');
  return category;
}

export async function createCategory(payload) {
  return Category.create(payload);
}

export async function updateCategory(id, payload) {
  const category = await Category.findByIdAndUpdate(id, payload, {
    returnDocument: 'after',
    runValidators: true,
  });
  if (!category) throw new ApiError(404, 'Category not found');
  return category;
}

export async function deleteCategory(id) {
  const category = await Category.findByIdAndDelete(id);
  if (!category) throw new ApiError(404, 'Category not found');
  return category;
}
