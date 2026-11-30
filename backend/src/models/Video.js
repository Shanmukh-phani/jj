import mongoose from 'mongoose';

const mediaSchema = new mongoose.Schema(
  {
    src: { type: String, trim: true, default: '' },
    alt: { type: String, trim: true, default: '' },
    publicId: { type: String, trim: true, default: '' },
    provider: {
      type: String,
      enum: ['cloudinary', 'local', ''],
      default: '',
    },
  },
  { _id: false },
);

const videoAssetSchema = new mongoose.Schema(
  {
    src: { type: String, trim: true, default: '' },
    publicId: { type: String, trim: true, default: '' },
    provider: {
      type: String,
      enum: ['cloudinary', 'local', ''],
      default: '',
    },
    format: { type: String, trim: true, default: '' },
    bytes: { type: Number, default: 0 },
    duration: { type: Number, default: 0 },
    width: { type: Number, default: 0 },
    height: { type: Number, default: 0 },
  },
  { _id: false },
);

export const VIDEO_SOURCE_TYPES = ['instagram', 'upload'];

const videoSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Video title is required'],
      trim: true,
      maxlength: 160,
    },
    description: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: '',
    },
    category: {
      type: String,
      trim: true,
      maxlength: 80,
      default: '',
    },
    sourceType: {
      type: String,
      enum: VIDEO_SOURCE_TYPES,
      required: true,
    },
    instagramUrl: {
      type: String,
      trim: true,
      maxlength: 500,
      default: '',
    },
    video: {
      type: videoAssetSchema,
      default: () => ({}),
    },
    thumbnail: {
      type: mediaSchema,
      default: () => ({}),
    },
    order: {
      type: Number,
      default: 0,
    },
    isPublished: {
      type: Boolean,
      default: true,
    },
    featured: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true },
);

videoSchema.index({ isPublished: 1, order: 1, createdAt: -1 });
videoSchema.index({ featured: 1, isPublished: 1, order: 1 });
videoSchema.index({ category: 1, order: 1 });

export const Video = mongoose.models.Video || mongoose.model('Video', videoSchema);
