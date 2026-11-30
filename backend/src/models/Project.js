import mongoose from 'mongoose';
import { slugify } from '../utils/slugify.js';

export const PROJECT_PROPERTY_TYPES = [
  'apartment',
  'villa',
  'independent-house',
  'office',
  'boutique-stay',
  'other',
];

const mediaSchema = new mongoose.Schema(
  {
    src: { type: String, required: true, trim: true },
    alt: { type: String, trim: true, default: '' },
    publicId: { type: String, trim: true, default: '' },
    width: { type: Number, default: 0 },
    height: { type: Number, default: 0 },
    format: { type: String, trim: true, default: '' },
    bytes: { type: Number, default: 0 },
    order: { type: Number, default: 0 },
    provider: {
      type: String,
      enum: ['cloudinary', 'local'],
      default: 'cloudinary',
    },
  },
  { _id: true },
);

const projectSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Project title is required'],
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
    description: {
      type: String,
      required: [true, 'Project description is required'],
      trim: true,
      maxlength: 5000,
    },
    location: {
      type: String,
      required: [true, 'Location is required'],
      trim: true,
      maxlength: 160,
    },
    propertyType: {
      type: String,
      enum: PROJECT_PROPERTY_TYPES,
      default: 'apartment',
    },
    year: {
      type: String,
      trim: true,
      maxlength: 12,
      default: '',
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'Category is required'],
    },
    coverImage: {
      type: mediaSchema,
      required: [true, 'Cover image is required'],
    },
    images: {
      type: [mediaSchema],
      default: [],
    },
    featured: {
      type: Boolean,
      default: false,
    },
    isPublished: {
      type: Boolean,
      default: false,
    },
    order: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true },
);

projectSchema.index({ title: 'text', description: 'text', location: 'text' });
projectSchema.index({ category: 1, isPublished: 1, featured: -1, createdAt: -1 });
projectSchema.index({ propertyType: 1, isPublished: 1 });

projectSchema.pre('validate', function ensureSlug() {
  if (!this.slug && this.title) {
    this.slug = slugify(this.title);
  } else if (this.slug) {
    this.slug = slugify(this.slug);
  }
});

export const Project = mongoose.models.Project || mongoose.model('Project', projectSchema);
