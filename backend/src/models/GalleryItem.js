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

const galleryItemSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      trim: true,
      maxlength: 160,
      default: '',
    },
    caption: {
      type: String,
      trim: true,
      maxlength: 500,
      default: '',
    },
    category: {
      type: String,
      trim: true,
      maxlength: 80,
      default: '',
    },
    image: {
      type: mediaSchema,
      required: true,
    },
    order: {
      type: Number,
      default: 0,
    },
    isPublished: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true },
);

galleryItemSchema.index({ isPublished: 1, order: 1, createdAt: -1 });
galleryItemSchema.index({ category: 1, order: 1 });

export const GalleryItem =
  mongoose.models.GalleryItem || mongoose.model('GalleryItem', galleryItemSchema);
