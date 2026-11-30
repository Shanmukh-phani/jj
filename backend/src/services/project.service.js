import { Category } from '../models/Category.js';
import { Project } from '../models/Project.js';
import { ApiError } from '../utils/ApiError.js';
import { buildPaginatedResult, getPagination } from '../utils/pagination.js';
import { buildSearchFilter, parseBoolean } from '../utils/query.js';
import { slugify } from '../utils/slugify.js';
import {
  collectProjectMedia,
  deleteStoredImages,
  findRemovedMedia,
} from './upload.service.js';

function normalizeMediaList(images = [], coverImage) {
  const list = Array.isArray(images) ? images.map((item, index) => ({
    ...item,
    order: item.order ?? index,
    alt: item.alt || '',
  })) : [];

  list.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  if (!list.length && coverImage?.src) {
    list.push({ ...coverImage, order: 0 });
  }

  return list.map((item, index) => ({ ...item, order: index }));
}

function resolveCoverImage(payload) {
  const images = normalizeMediaList(payload.images, payload.coverImage);
  if (!images.length) {
    throw new ApiError(400, 'At least one project image is required');
  }

  const coverPublicId = payload.coverImage?.publicId || payload.coverImage?.src;
  const cover =
    images.find((item) => (item.publicId && item.publicId === coverPublicId) || item.src === coverPublicId)
    || images[0];

  return {
    coverImage: {
      ...cover,
      alt: payload.coverImage?.alt || cover.alt || payload.title || '',
    },
    images,
  };
}

async function resolveCategoryFilter(categoryValue) {
  if (!categoryValue) return null;

  if (/^[a-f\d]{24}$/i.test(categoryValue)) {
    return categoryValue;
  }

  const category = await Category.findOne({ slug: slugify(categoryValue) }).select('_id');
  return category?._id || null;
}

export async function listProjects({ query, publishedOnly = false } = {}) {
  const { page, limit, skip } = getPagination(query);
  const categoryId = await resolveCategoryFilter(query.category);
  const featured = parseBoolean(query.featured);
  const publishedFilter = parseBoolean(query.published ?? query.isPublished);

  if (query.category && !categoryId) {
    return buildPaginatedResult({ items: [], total: 0, page, limit });
  }

  const filter = {
    ...(publishedOnly ? { isPublished: true } : publishedFilter === undefined ? {} : { isPublished: publishedFilter }),
    ...(categoryId ? { category: categoryId } : {}),
    ...(featured === undefined ? {} : { featured }),
    ...(query.propertyType ? { propertyType: query.propertyType } : {}),
    ...buildSearchFilter(query.search, ['title', 'description', 'location', 'slug', 'year', 'propertyType']),
  };

  const [items, total] = await Promise.all([
    Project.find(filter)
      .populate('category', 'name slug')
      .sort({ featured: -1, order: 1, createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Project.countDocuments(filter),
  ]);

  return buildPaginatedResult({ items, total, page, limit });
}

export async function getProjectById(id) {
  const project = await Project.findById(id).populate('category', 'name slug');
  if (!project) throw new ApiError(404, 'Project not found');
  return project;
}

export async function getProjectBySlug(slug, { publishedOnly = false } = {}) {
  const project = await Project.findOne({
    slug: slugify(slug),
    ...(publishedOnly ? { isPublished: true } : {}),
  }).populate('category', 'name slug');

  if (!project) throw new ApiError(404, 'Project not found');
  return project;
}

export async function createProject(payload) {
  const category = await Category.findById(payload.category);
  if (!category) throw new ApiError(400, 'Category does not exist');

  const media = resolveCoverImage(payload);
  const project = await Project.create({
    ...payload,
    ...media,
  });
  return project.populate('category', 'name slug');
}

export async function updateProject(id, payload) {
  if (payload.category) {
    const category = await Category.findById(payload.category);
    if (!category) throw new ApiError(400, 'Category does not exist');
  }

  const existing = await Project.findById(id);
  if (!existing) throw new ApiError(404, 'Project not found');

  const nextPayload = { ...payload };
  if (payload.images || payload.coverImage) {
    Object.assign(
      nextPayload,
      resolveCoverImage({
        title: payload.title || existing.title,
        images: payload.images ?? existing.images,
        coverImage: payload.coverImage ?? existing.coverImage,
      }),
    );

    const removed = findRemovedMedia(
      collectProjectMedia(existing),
      collectProjectMedia(nextPayload),
    );
    await deleteStoredImages(removed);
  }

  const project = await Project.findByIdAndUpdate(id, nextPayload, {
    returnDocument: 'after',
    runValidators: true,
  }).populate('category', 'name slug');

  if (!project) throw new ApiError(404, 'Project not found');
  return project;
}

export async function deleteProject(id) {
  const project = await Project.findByIdAndDelete(id);
  if (!project) throw new ApiError(404, 'Project not found');
  await deleteStoredImages(collectProjectMedia(project));
  return project;
}
