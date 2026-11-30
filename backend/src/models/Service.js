import mongoose from 'mongoose';
import { slugify } from '../utils/slugify.js';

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

const serviceSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Service title is required'],
      trim: true,
      maxlength: 160,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 180,
    },
    summary: {
      type: String,
      required: [true, 'Service summary is required'],
      trim: true,
      maxlength: 300,
    },
    description: {
      type: String,
      required: [true, 'Service description is required'],
      trim: true,
      maxlength: 4000,
    },
    icon: {
      type: String,
      trim: true,
      maxlength: 60,
      default: 'Sparkles',
    },
    image: {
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
  },
  { timestamps: true },
);

serviceSchema.pre('validate', function ensureSlug() {
  if (!this.slug && this.title) {
    this.slug = slugify(this.title);
  } else if (this.slug) {
    this.slug = slugify(this.slug);
  }
});

export const Service = mongoose.models.Service || mongoose.model('Service', serviceSchema);
