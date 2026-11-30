import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomUUID } from 'node:crypto';
import { cloudinary, isCloudinaryConfigured } from '../config/cloudinary.js';
import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';

const backendRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const localUploadsDir = path.join(backendRoot, 'uploads');

const ALLOWED_MIME = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif']);
const ALLOWED_VIDEO_MIME = new Set(['video/mp4', 'video/quicktime', 'video/webm']);

function assertValidImage(file) {
  if (!file) {
    throw new ApiError(400, 'No image file provided');
  }

  if (!ALLOWED_MIME.has(file.mimetype)) {
    throw new ApiError(400, 'Only JPEG, PNG, WebP, and GIF images are allowed');
  }

  if (file.size > env.upload.maxFileBytes) {
    const mb = Math.round(env.upload.maxFileBytes / (1024 * 1024));
    throw new ApiError(400, `Each image must be ${mb}MB or smaller`);
  }
}

async function ensureLocalUploadsDir() {
  await fs.mkdir(localUploadsDir, { recursive: true });
}

async function uploadToCloudinary(file) {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: env.cloudinary.folder,
        resource_type: 'image',
        overwrite: false,
      },
      (error, result) => {
        if (error) {
          reject(new ApiError(502, error.message || 'Cloudinary upload failed'));
          return;
        }
        resolve({
          src: result.secure_url,
          alt: '',
          publicId: result.public_id,
          width: result.width || 0,
          height: result.height || 0,
          format: result.format || '',
          bytes: result.bytes || file.size || 0,
          order: 0,
          provider: 'cloudinary',
        });
      },
    );

    stream.end(file.buffer);
  });
}

async function uploadToLocal(file) {
  await ensureLocalUploadsDir();
  const extension = path.extname(file.originalname || '').toLowerCase() || '.jpg';
  const safeExt = ['.jpg', '.jpeg', '.png', '.webp', '.gif'].includes(extension) ? extension : '.jpg';
  const filename = `${Date.now()}-${randomUUID()}${safeExt}`;
  const absolutePath = path.join(localUploadsDir, filename);
  await fs.writeFile(absolutePath, file.buffer);

  return {
    src: `/uploads/${filename}`,
    alt: '',
    publicId: filename,
    width: 0,
    height: 0,
    format: safeExt.replace('.', ''),
    bytes: file.size || 0,
    order: 0,
    provider: 'local',
  };
}

export async function uploadImageFile(file) {
  assertValidImage(file);

  if (isCloudinaryConfigured) {
    return uploadToCloudinary(file);
  }

  if (env.isProduction) {
    throw new ApiError(
      503,
      'Cloudinary is not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET.',
    );
  }

  return uploadToLocal(file);
}

function assertValidVideo(file) {
  if (!file) {
    throw new ApiError(400, 'No video file provided');
  }

  if (!ALLOWED_VIDEO_MIME.has(file.mimetype)) {
    throw new ApiError(400, 'Only MP4, MOV, and WebM videos are allowed');
  }

  if (file.size > env.upload.maxVideoBytes) {
    const mb = Math.round(env.upload.maxVideoBytes / (1024 * 1024));
    throw new ApiError(400, `Each video must be ${mb}MB or smaller`);
  }
}

async function uploadVideoToCloudinary(file) {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: `${env.cloudinary.folder}/videos`,
        resource_type: 'video',
        overwrite: false,
      },
      (error, result) => {
        if (error) {
          reject(new ApiError(502, error.message || 'Cloudinary video upload failed'));
          return;
        }
        resolve({
          src: result.secure_url,
          publicId: result.public_id,
          provider: 'cloudinary',
          format: result.format || '',
          bytes: result.bytes || file.size || 0,
          duration: result.duration || 0,
          width: result.width || 0,
          height: result.height || 0,
        });
      },
    );

    stream.end(file.buffer);
  });
}

async function uploadVideoToLocal(file) {
  await ensureLocalUploadsDir();
  const extension = path.extname(file.originalname || '').toLowerCase() || '.mp4';
  const safeExt = ['.mp4', '.mov', '.webm'].includes(extension) ? extension : '.mp4';
  const filename = `${Date.now()}-${randomUUID()}${safeExt}`;
  const absolutePath = path.join(localUploadsDir, filename);
  await fs.writeFile(absolutePath, file.buffer);

  return {
    src: `/uploads/${filename}`,
    publicId: filename,
    provider: 'local',
    format: safeExt.replace('.', ''),
    bytes: file.size || 0,
    duration: 0,
    width: 0,
    height: 0,
  };
}

export async function uploadVideoFile(file) {
  assertValidVideo(file);

  if (isCloudinaryConfigured) {
    return uploadVideoToCloudinary(file);
  }

  if (env.isProduction) {
    throw new ApiError(
      503,
      'Cloudinary is not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET.',
    );
  }

  return uploadVideoToLocal(file);
}

export async function deleteStoredVideo(media) {
  if (!media?.publicId) return;

  if (media.provider === 'cloudinary' || (!media.provider && isCloudinaryConfigured)) {
    if (!isCloudinaryConfigured) return;
    try {
      await cloudinary.uploader.destroy(media.publicId, { resource_type: 'video' });
    } catch {
      // best effort
    }
    return;
  }

  if (media.provider === 'local') {
    const absolutePath = path.join(localUploadsDir, path.basename(media.publicId));
    await fs.unlink(absolutePath).catch(() => {});
  }
}

export async function uploadImageFiles(files = []) {
  if (!files.length) {
    throw new ApiError(400, 'Select at least one image to upload');
  }

  if (files.length > env.upload.maxFiles) {
    throw new ApiError(400, `You can upload at most ${env.upload.maxFiles} images at once`);
  }

  const uploaded = [];
  for (const [index, file] of files.entries()) {
    const media = await uploadImageFile(file);
    uploaded.push({ ...media, order: index });
  }
  return uploaded;
}

export async function deleteStoredImage(media) {
  if (!media?.publicId) return;

  if (media.provider === 'cloudinary' || (!media.provider && isCloudinaryConfigured)) {
    if (!isCloudinaryConfigured) return;
    try {
      await cloudinary.uploader.destroy(media.publicId, { resource_type: 'image' });
    } catch {
      // Best-effort cleanup; do not block project updates if remote delete fails.
    }
    return;
  }

  if (media.provider === 'local') {
    const absolutePath = path.join(localUploadsDir, path.basename(media.publicId));
    await fs.unlink(absolutePath).catch(() => {});
  }
}

export async function deleteStoredImages(mediaList = []) {
  await Promise.all(mediaList.map((media) => deleteStoredImage(media)));
}

export function collectProjectMedia(project) {
  if (!project) return [];
  const items = [];
  if (project.coverImage?.src) items.push(project.coverImage);
  if (Array.isArray(project.images)) items.push(...project.images);
  return items;
}

export function findRemovedMedia(previousMedia = [], nextMedia = []) {
  const nextIds = new Set(
    nextMedia
      .map((item) => item?.publicId || item?.src)
      .filter(Boolean),
  );

  return previousMedia.filter((item) => {
    const key = item?.publicId || item?.src;
    return key && !nextIds.has(key);
  });
}
