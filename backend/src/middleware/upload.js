import multer from 'multer';
import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';

const storage = multer.memoryStorage();

function fileFilter(_req, file, cb) {
  const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
  if (!allowed.includes(file.mimetype)) {
    cb(new ApiError(400, 'Only JPEG, PNG, WebP, and GIF images are allowed'));
    return;
  }
  cb(null, true);
}

function videoFilter(_req, file, cb) {
  const allowed = ['video/mp4', 'video/quicktime', 'video/webm'];
  if (!allowed.includes(file.mimetype)) {
    cb(new ApiError(400, 'Only MP4, MOV, and WebM videos are allowed'));
    return;
  }
  cb(null, true);
}

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: env.upload.maxFileBytes,
    files: env.upload.maxFiles,
  },
}).array('images', env.upload.maxFiles);

const videoUpload = multer({
  storage,
  fileFilter: videoFilter,
  limits: {
    fileSize: env.upload.maxVideoBytes,
    files: 1,
  },
}).single('video');

export function projectImageUpload(req, res, next) {
  upload(req, res, (error) => {
    if (error) {
      next(error);
      return;
    }
    next();
  });
}

export function videoFileUpload(req, res, next) {
  videoUpload(req, res, (error) => {
    if (error) {
      next(error);
      return;
    }
    next();
  });
}

const aiImageUpload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: env.upload.maxFileBytes,
    files: 1,
  },
}).single('image');

export function aiVisualizerImageUpload(req, res, next) {
  aiImageUpload(req, res, (error) => {
    if (error) {
      next(error);
      return;
    }
    next();
  });
}
