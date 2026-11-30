import { Video } from '../models/Video.js';
import { ApiError } from '../utils/ApiError.js';
import { isValidInstagramUrl, normalizeInstagramPermalink } from '../utils/instagram.js';
import { buildPaginatedResult, getPagination } from '../utils/pagination.js';
import { buildSearchFilter, parseBoolean } from '../utils/query.js';

function normalizeThumbnail(thumbnail = {}, title = '') {
  if (!thumbnail?.src) {
    return { src: '', alt: '', publicId: '', provider: '' };
  }
  return {
    src: thumbnail.src,
    alt: thumbnail.alt || title || 'Video thumbnail',
    publicId: thumbnail.publicId || '',
    provider: thumbnail.provider || '',
  };
}

function normalizeUploadVideo(video = {}) {
  if (!video?.src) {
    throw new ApiError(400, 'Uploaded video file is required for MP4 videos.');
  }
  return {
    src: video.src,
    publicId: video.publicId || '',
    provider: video.provider || '',
    format: video.format || '',
    bytes: video.bytes || 0,
    duration: video.duration || 0,
    width: video.width || 0,
    height: video.height || 0,
  };
}

function normalizePayload(payload = {}) {
  const sourceType = payload.sourceType;
  if (!['instagram', 'upload'].includes(sourceType)) {
    throw new ApiError(400, 'sourceType must be instagram or upload.');
  }

  const title = String(payload.title || '').trim();
  if (title.length < 2) {
    throw new ApiError(400, 'Title must be at least 2 characters.');
  }

  const base = {
    title,
    description: String(payload.description || '').trim(),
    category: String(payload.category || '').trim(),
    sourceType,
    order: Number.isFinite(Number(payload.order)) ? Number(payload.order) : 0,
    isPublished: payload.isPublished !== false,
    featured: Boolean(payload.featured),
    thumbnail: normalizeThumbnail(payload.thumbnail, title),
    instagramUrl: '',
    video: {
      src: '',
      publicId: '',
      provider: '',
      format: '',
      bytes: 0,
      duration: 0,
      width: 0,
      height: 0,
    },
  };

  if (sourceType === 'instagram') {
    if (!isValidInstagramUrl(payload.instagramUrl)) {
      throw new ApiError(400, 'Enter a valid Instagram Reel or post URL.');
    }
    base.instagramUrl = normalizeInstagramPermalink(payload.instagramUrl);
    return base;
  }

  base.video = normalizeUploadVideo(payload.video);
  return base;
}

export async function listVideos({ query, publishedOnly = false } = {}) {
  const { page, limit, skip } = getPagination(query);
  const publishedFilter = parseBoolean(query.published ?? query.isPublished);
  const featuredFilter = parseBoolean(query.featured);
  const category = query.category ? String(query.category).trim() : '';
  const sourceType = query.sourceType ? String(query.sourceType).trim() : '';

  const filter = {
    ...(publishedOnly ? { isPublished: true } : publishedFilter === undefined ? {} : { isPublished: publishedFilter }),
    ...(featuredFilter === undefined ? {} : { featured: featuredFilter }),
    ...(category && category !== 'all' ? { category } : {}),
    ...(sourceType ? { sourceType } : {}),
    ...buildSearchFilter(query.search, ['title', 'description', 'category']),
  };

  const [items, total] = await Promise.all([
    Video.find(filter).sort({ order: 1, createdAt: -1 }).skip(skip).limit(limit),
    Video.countDocuments(filter),
  ]);

  return buildPaginatedResult({ items, total, page, limit });
}

export async function getVideoById(id) {
  const item = await Video.findById(id);
  if (!item) throw new ApiError(404, 'Video not found');
  return item;
}

export async function createVideo(payload) {
  return Video.create(normalizePayload(payload));
}

export async function updateVideo(id, payload) {
  const existing = await getVideoById(id);
  const merged = {
    title: payload.title ?? existing.title,
    description: payload.description ?? existing.description,
    category: payload.category ?? existing.category,
    sourceType: payload.sourceType ?? existing.sourceType,
    instagramUrl: payload.instagramUrl ?? existing.instagramUrl,
    video: payload.video ?? existing.video,
    thumbnail: payload.thumbnail ?? existing.thumbnail,
    order: payload.order ?? existing.order,
    isPublished: payload.isPublished ?? existing.isPublished,
    featured: payload.featured ?? existing.featured,
  };

  const next = normalizePayload(merged);
  const item = await Video.findByIdAndUpdate(id, next, {
    returnDocument: 'after',
    runValidators: true,
  });
  if (!item) throw new ApiError(404, 'Video not found');
  return item;
}

export async function deleteVideo(id) {
  const item = await Video.findByIdAndDelete(id);
  if (!item) throw new ApiError(404, 'Video not found');
  return item;
}

export async function reorderVideos(orderedIds = []) {
  if (!Array.isArray(orderedIds) || !orderedIds.length) {
    throw new ApiError(400, 'Provide an ordered list of video ids.');
  }

  const ops = orderedIds.map((id, index) => ({
    updateOne: {
      filter: { _id: id },
      update: { $set: { order: index } },
    },
  }));

  await Video.bulkWrite(ops);
  return listVideos({ query: { limit: 100 }, publishedOnly: false });
}

export async function listVideoCategories({ publishedOnly = true } = {}) {
  const filter = publishedOnly ? { isPublished: true } : {};
  const categories = await Video.distinct('category', {
    ...filter,
    category: { $nin: ['', null] },
  });
  return categories.sort((a, b) => a.localeCompare(b));
}
