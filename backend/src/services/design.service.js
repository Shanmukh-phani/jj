import {
  CUSTOMIZER_LAYER_TYPES,
  CUSTOMIZER_MATERIAL_TYPES,
  CUSTOMIZER_OPTION_TYPES,
} from '../constants/customizer.js';
import { DESIGN_COLLECTIONS, DESIGN_COLLECTION_VALUES } from '../constants/designCollections.js';
import { Design } from '../models/Design.js';
import { ApiError } from '../utils/ApiError.js';
import { buildPaginatedResult, getPagination } from '../utils/pagination.js';
import { buildSearchFilter, parseBoolean } from '../utils/query.js';
import { deleteStoredImages } from './upload.service.js';

function normalizeMedia(image = {}, title = '', order = 0) {
  if (!image?.src) {
    throw new ApiError(400, 'Design image is required.');
  }

  return {
    src: image.src,
    alt: image.alt || title || 'Design image',
    publicId: image.publicId || '',
    width: image.width || 0,
    height: image.height || 0,
    format: image.format || '',
    bytes: image.bytes || 0,
    order: image.order ?? order,
    provider: image.provider === 'local' ? 'local' : 'cloudinary',
  };
}

function normalizeOptionalMedia(image, title = '') {
  if (!image?.src) return undefined;
  return {
    src: image.src,
    alt: image.alt || title || '',
    publicId: image.publicId || '',
    width: image.width || 0,
    height: image.height || 0,
    format: image.format || '',
    bytes: image.bytes || 0,
    order: image.order || 0,
    provider: image.provider === 'cloudinary' ? 'cloudinary' : image.provider === 'local' ? 'local' : '',
  };
}

function normalizeMaterials(materials) {
  if (!Array.isArray(materials)) return [];
  return materials
    .map((item) => String(item || '').trim())
    .filter(Boolean)
    .slice(0, 20);
}

function normalizeCustomizer(raw, title = '') {
  if (!raw || typeof raw !== 'object') {
    return { enabled: false, canvasWidth: 1200, canvasHeight: 1500, optionGroups: [], layers: [] };
  }

  const optionGroups = Array.isArray(raw.optionGroups)
    ? raw.optionGroups
        .filter((group) => group?.key && group?.label)
        .slice(0, 20)
        .map((group) => {
          const options = Array.isArray(group.options)
            ? group.options
                .filter((option) => option?.key && option?.label)
                .slice(0, 40)
                .map((option) => ({
                  key: String(option.key).trim(),
                  label: String(option.label).trim(),
                  swatchColor: option.swatchColor || '',
                  finish: option.finish || '',
                  materialType: CUSTOMIZER_MATERIAL_TYPES.includes(option.materialType)
                    ? option.materialType
                    : '',
                  previewImage: normalizeOptionalMedia(option.previewImage, `${title} ${option.label}`),
                  textureImage: normalizeOptionalMedia(option.textureImage, `${option.label} texture`),
                  layerImage: normalizeOptionalMedia(option.layerImage, `${option.label} layer`),
                }))
            : [];

          return {
            key: String(group.key).trim(),
            label: String(group.label).trim(),
            type: CUSTOMIZER_OPTION_TYPES.includes(group.type) ? group.type : 'material',
            layerKey: group.layerKey || '',
            defaultOptionKey: group.defaultOptionKey || options[0]?.key || '',
            options,
          };
        })
    : [];

  const layers = Array.isArray(raw.layers)
    ? raw.layers
        .filter((layer) => layer?.key)
        .slice(0, 24)
        .map((layer, index) => ({
          key: String(layer.key).trim(),
          label: layer.label || layer.key,
          type: CUSTOMIZER_LAYER_TYPES.includes(layer.type) ? layer.type : 'overlay',
          zIndex: Number.isFinite(Number(layer.zIndex)) ? Number(layer.zIndex) : index,
          x: Math.min(100, Math.max(0, Number(layer.x) || 0)),
          y: Math.min(100, Math.max(0, Number(layer.y) || 0)),
          width: Math.min(100, Math.max(0, Number(layer.width) || 100)),
          height: Math.min(100, Math.max(0, Number(layer.height) || 100)),
          blendMode: layer.blendMode || 'normal',
          opacity: Math.min(1, Math.max(0, Number(layer.opacity ?? 1))),
          image: normalizeOptionalMedia(layer.image, `${title} ${layer.label || layer.key}`),
          variants: Array.isArray(layer.variants)
            ? layer.variants
                .filter((variant) => variant?.optionKey && variant?.image?.src)
                .slice(0, 40)
                .map((variant) => ({
                  optionKey: String(variant.optionKey).trim(),
                  image: normalizeOptionalMedia(variant.image, variant.optionKey),
                }))
            : [],
        }))
    : [];

  return {
    enabled: Boolean(raw.enabled),
    canvasWidth: Number(raw.canvasWidth) || 1200,
    canvasHeight: Number(raw.canvasHeight) || 1500,
    baseImage: normalizeOptionalMedia(raw.baseImage, title),
    optionGroups,
    layers,
  };
}

export function getDesignMeta() {
  return {
    collections: DESIGN_COLLECTIONS,
    finishTypes: [
      'laminate',
      'acrylic',
      'mixed',
      'wood',
      'glass',
      'veneer',
      'paint',
      'other',
    ],
    customizerOptionTypes: CUSTOMIZER_OPTION_TYPES,
    customizerLayerTypes: CUSTOMIZER_LAYER_TYPES,
    customizerMaterialTypes: CUSTOMIZER_MATERIAL_TYPES,
  };
}

export async function listDesigns({ query = {}, publishedOnly = false } = {}) {
  const { page, limit, skip } = getPagination(query);
  const publishedFilter = parseBoolean(query.published ?? query.isPublished);
  const collection = query.collection ? String(query.collection).trim() : '';
  const finishType = query.finishType ? String(query.finishType).trim() : '';
  const featured = parseBoolean(query.featured);

  if (collection && collection !== 'all' && !DESIGN_COLLECTION_VALUES.includes(collection)) {
    throw new ApiError(400, 'Invalid design collection.');
  }

  const filter = {
    ...(publishedOnly
      ? { isPublished: true }
      : publishedFilter === undefined
        ? {}
        : { isPublished: publishedFilter }),
    ...(collection && collection !== 'all' ? { collectionType: collection } : {}),
    ...(finishType && finishType !== 'all' ? { finishType } : {}),
    ...(featured === undefined ? {} : { featured }),
    ...buildSearchFilter(query.search, ['title', 'description', 'finish', 'color']),
  };

  const [items, total] = await Promise.all([
    Design.find(filter).sort({ order: 1, featured: -1, createdAt: -1 }).skip(skip).limit(limit),
    Design.countDocuments(filter),
  ]);

  return buildPaginatedResult({ items, total, page, limit });
}

export async function getDesignById(id) {
  const item = await Design.findById(id);
  if (!item) throw new ApiError(404, 'Design not found');
  return item;
}

export async function getDesignBySlug(slug, { publishedOnly = true } = {}) {
  const filter = { slug: String(slug || '').toLowerCase().trim() };
  if (publishedOnly) filter.isPublished = true;
  const item = await Design.findOne(filter);
  if (!item) throw new ApiError(404, 'Design not found');
  return item;
}

export async function listRelatedDesigns(design, { limit = 4 } = {}) {
  return Design.find({
    _id: { $ne: design._id },
    collectionType: design.collectionType || design.collection,
    isPublished: true,
  })
    .sort({ order: 1, createdAt: -1 })
    .limit(limit);
}

export async function createDesign(payload) {
  const collectionType = payload.collectionType || payload.collection;
  if (!DESIGN_COLLECTION_VALUES.includes(collectionType)) {
    throw new ApiError(400, 'Select a valid collection.');
  }

  const coverImage = normalizeMedia(payload.coverImage, payload.title, 0);
  const images = Array.isArray(payload.images)
    ? payload.images.map((image, index) => normalizeMedia(image, payload.title, index + 1))
    : [];

  return Design.create({
    title: payload.title,
    slug: payload.slug,
    description: payload.description || '',
    collectionType,
    finishType: payload.finishType || 'laminate',
    finish: payload.finish || '',
    color: payload.color || '',
    materials: normalizeMaterials(payload.materials),
    coverImage,
    images,
    customizer: normalizeCustomizer(payload.customizer, payload.title),
    featured: Boolean(payload.featured),
    isPublished: payload.isPublished !== false,
    order: payload.order ?? 0,
  });
}

export async function updateDesign(id, payload) {
  const existing = await getDesignById(id);
  const collectionType =
    payload.collectionType !== undefined
      ? payload.collectionType
      : payload.collection !== undefined
        ? payload.collection
        : undefined;

  const next = {
    ...(payload.title !== undefined ? { title: payload.title } : {}),
    ...(payload.slug !== undefined ? { slug: payload.slug } : {}),
    ...(payload.description !== undefined ? { description: payload.description } : {}),
    ...(collectionType !== undefined ? { collectionType } : {}),
    ...(payload.finishType !== undefined ? { finishType: payload.finishType } : {}),
    ...(payload.finish !== undefined ? { finish: payload.finish } : {}),
    ...(payload.color !== undefined ? { color: payload.color } : {}),
    ...(payload.materials !== undefined ? { materials: normalizeMaterials(payload.materials) } : {}),
    ...(payload.featured !== undefined ? { featured: Boolean(payload.featured) } : {}),
    ...(payload.isPublished !== undefined ? { isPublished: Boolean(payload.isPublished) } : {}),
    ...(payload.order !== undefined ? { order: payload.order } : {}),
    ...(payload.coverImage !== undefined
      ? { coverImage: normalizeMedia(payload.coverImage, payload.title ?? existing.title, 0) }
      : {}),
    ...(payload.images !== undefined
      ? {
          images: (payload.images || []).map((image, index) =>
            normalizeMedia(image, payload.title ?? existing.title, index + 1),
          ),
        }
      : {}),
    ...(payload.customizer !== undefined
      ? { customizer: normalizeCustomizer(payload.customizer, payload.title ?? existing.title) }
      : {}),
  };

  if (next.collectionType && !DESIGN_COLLECTION_VALUES.includes(next.collectionType)) {
    throw new ApiError(400, 'Select a valid collection.');
  }

  const removed = [];
  if (payload.coverImage && existing.coverImage?.publicId && existing.coverImage.publicId !== next.coverImage?.publicId) {
    removed.push(existing.coverImage);
  }
  if (payload.images) {
    const keep = new Set((next.images || []).map((image) => image.publicId).filter(Boolean));
    for (const image of existing.images || []) {
      if (image.publicId && !keep.has(image.publicId)) removed.push(image);
    }
  }

  const item = await Design.findByIdAndUpdate(id, next, {
    returnDocument: 'after',
    runValidators: true,
  });

  if (!item) throw new ApiError(404, 'Design not found');
  if (removed.length) {
    await deleteStoredImages(removed).catch(() => undefined);
  }
  return item;
}

export async function deleteDesign(id) {
  const item = await Design.findByIdAndDelete(id);
  if (!item) throw new ApiError(404, 'Design not found');
  const media = [item.coverImage, ...(item.images || [])].filter(Boolean);
  await deleteStoredImages(media).catch(() => undefined);
  return item;
}
