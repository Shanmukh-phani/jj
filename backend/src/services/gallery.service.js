import { GalleryItem } from '../models/GalleryItem.js';
import { ApiError } from '../utils/ApiError.js';
import { buildPaginatedResult, getPagination } from '../utils/pagination.js';
import { buildSearchFilter, parseBoolean } from '../utils/query.js';

function normalizeImage(image = {}, title = '') {
  if (!image?.src) {
    throw new ApiError(400, 'Gallery image is required.');
  }

  return {
    src: image.src,
    alt: image.alt || title || 'Gallery image',
    publicId: image.publicId || '',
    provider: image.provider || '',
  };
}

export async function listGalleryItems({ query, publishedOnly = false } = {}) {
  const { page, limit, skip } = getPagination(query);
  const publishedFilter = parseBoolean(query.published ?? query.isPublished);
  const category = query.category ? String(query.category).trim() : '';

  const filter = {
    ...(publishedOnly ? { isPublished: true } : publishedFilter === undefined ? {} : { isPublished: publishedFilter }),
    ...(category && category !== 'all' ? { category } : {}),
    ...buildSearchFilter(query.search, ['title', 'caption', 'category']),
  };

  const [items, total] = await Promise.all([
    GalleryItem.find(filter).sort({ order: 1, createdAt: -1 }).skip(skip).limit(limit),
    GalleryItem.countDocuments(filter),
  ]);

  return buildPaginatedResult({ items, total, page, limit });
}

export async function getGalleryItemById(id) {
  const item = await GalleryItem.findById(id);
  if (!item) throw new ApiError(404, 'Gallery item not found');
  return item;
}

export async function createGalleryItem(payload) {
  return GalleryItem.create({
    title: payload.title || '',
    caption: payload.caption || '',
    category: payload.category || '',
    order: payload.order ?? 0,
    isPublished: payload.isPublished !== false,
    image: normalizeImage(payload.image, payload.title),
  });
}

export async function createGalleryItemsBulk(items = []) {
  if (!Array.isArray(items) || !items.length) {
    throw new ApiError(400, 'Provide at least one gallery image.');
  }

  const docs = items.map((item, index) => ({
    title: item.title || '',
    caption: item.caption || '',
    category: item.category || '',
    order: item.order ?? index,
    isPublished: item.isPublished !== false,
    image: normalizeImage(item.image, item.title),
  }));

  return GalleryItem.insertMany(docs);
}

export async function updateGalleryItem(id, payload) {
  const existing = await getGalleryItemById(id);
  const next = {
    ...(payload.title !== undefined ? { title: payload.title } : {}),
    ...(payload.caption !== undefined ? { caption: payload.caption } : {}),
    ...(payload.category !== undefined ? { category: payload.category } : {}),
    ...(payload.order !== undefined ? { order: payload.order } : {}),
    ...(payload.isPublished !== undefined ? { isPublished: payload.isPublished } : {}),
    ...(payload.image !== undefined
      ? { image: normalizeImage(payload.image, payload.title ?? existing.title) }
      : {}),
  };

  const item = await GalleryItem.findByIdAndUpdate(id, next, {
    returnDocument: 'after',
    runValidators: true,
  });

  if (!item) throw new ApiError(404, 'Gallery item not found');
  return item;
}

export async function deleteGalleryItem(id) {
  const item = await GalleryItem.findByIdAndDelete(id);
  if (!item) throw new ApiError(404, 'Gallery item not found');
  return item;
}

export async function listGalleryCategories({ publishedOnly = true } = {}) {
  const filter = publishedOnly ? { isPublished: true } : {};
  const categories = await GalleryItem.distinct('category', {
    ...filter,
    category: { $nin: ['', null] },
  });
  return categories.sort((a, b) => a.localeCompare(b));
}
