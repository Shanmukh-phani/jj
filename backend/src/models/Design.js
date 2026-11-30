import mongoose from 'mongoose';
import {
  CUSTOMIZER_LAYER_TYPES,
  CUSTOMIZER_MATERIAL_TYPES,
  CUSTOMIZER_OPTION_TYPES,
} from '../constants/customizer.js';
import { DESIGN_COLLECTION_VALUES, DESIGN_FINISH_TYPES } from '../constants/designCollections.js';
import { slugify } from '../utils/slugify.js';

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

const optionalMediaSchema = new mongoose.Schema(
  {
    src: { type: String, trim: true, default: '' },
    alt: { type: String, trim: true, default: '' },
    publicId: { type: String, trim: true, default: '' },
    width: { type: Number, default: 0 },
    height: { type: Number, default: 0 },
    format: { type: String, trim: true, default: '' },
    bytes: { type: Number, default: 0 },
    order: { type: Number, default: 0 },
    provider: {
      type: String,
      enum: ['cloudinary', 'local', ''],
      default: '',
    },
  },
  { _id: false },
);

const customizerOptionSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, trim: true, maxlength: 80 },
    label: { type: String, required: true, trim: true, maxlength: 120 },
    swatchColor: { type: String, trim: true, maxlength: 20, default: '' },
    finish: { type: String, trim: true, maxlength: 80, default: '' },
    materialType: {
      type: String,
      enum: [...CUSTOMIZER_MATERIAL_TYPES, ''],
      default: '',
    },
    previewImage: { type: optionalMediaSchema, default: undefined },
    textureImage: { type: optionalMediaSchema, default: undefined },
    layerImage: { type: optionalMediaSchema, default: undefined },
  },
  { _id: false },
);

const customizerOptionGroupSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, trim: true, maxlength: 80 },
    label: { type: String, required: true, trim: true, maxlength: 120 },
    type: {
      type: String,
      enum: CUSTOMIZER_OPTION_TYPES,
      default: 'material',
    },
    layerKey: { type: String, trim: true, maxlength: 80, default: '' },
    defaultOptionKey: { type: String, trim: true, maxlength: 80, default: '' },
    options: { type: [customizerOptionSchema], default: [] },
  },
  { _id: false },
);

const customizerLayerVariantSchema = new mongoose.Schema(
  {
    optionKey: { type: String, required: true, trim: true, maxlength: 80 },
    image: { type: optionalMediaSchema, required: true },
  },
  { _id: false },
);

const customizerLayerSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, trim: true, maxlength: 80 },
    label: { type: String, trim: true, maxlength: 120, default: '' },
    type: {
      type: String,
      enum: CUSTOMIZER_LAYER_TYPES,
      default: 'overlay',
    },
    zIndex: { type: Number, default: 1 },
    x: { type: Number, default: 0, min: 0, max: 100 },
    y: { type: Number, default: 0, min: 0, max: 100 },
    width: { type: Number, default: 100, min: 0, max: 100 },
    height: { type: Number, default: 100, min: 0, max: 100 },
    blendMode: { type: String, trim: true, maxlength: 40, default: 'normal' },
    opacity: { type: Number, default: 1, min: 0, max: 1 },
    image: { type: optionalMediaSchema, default: undefined },
    variants: { type: [customizerLayerVariantSchema], default: [] },
  },
  { _id: false },
);

const customizerSchema = new mongoose.Schema(
  {
    enabled: { type: Boolean, default: false },
    canvasWidth: { type: Number, default: 1200 },
    canvasHeight: { type: Number, default: 1500 },
    baseImage: { type: optionalMediaSchema, default: undefined },
    optionGroups: { type: [customizerOptionGroupSchema], default: [] },
    layers: { type: [customizerLayerSchema], default: [] },
  },
  { _id: false },
);

const designSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Design name is required'],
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
      trim: true,
      maxlength: 5000,
      default: '',
    },
    collectionType: {
      type: String,
      enum: DESIGN_COLLECTION_VALUES,
      required: [true, 'Collection is required'],
      index: true,
    },
    finishType: {
      type: String,
      enum: DESIGN_FINISH_TYPES,
      default: 'laminate',
    },
    finish: {
      type: String,
      trim: true,
      maxlength: 120,
      default: '',
    },
    color: {
      type: String,
      trim: true,
      maxlength: 120,
      default: '',
    },
    materials: {
      type: [String],
      default: [],
    },
    coverImage: {
      type: mediaSchema,
      required: [true, 'Cover image is required'],
    },
    images: {
      type: [mediaSchema],
      default: [],
    },
    customizer: {
      type: customizerSchema,
      default: () => ({ enabled: false, optionGroups: [], layers: [] }),
    },
    featured: {
      type: Boolean,
      default: false,
    },
    isPublished: {
      type: Boolean,
      default: true,
    },
    order: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true },
);

designSchema.index({ title: 'text', description: 'text', finish: 'text', color: 'text' });
designSchema.index({ collectionType: 1, isPublished: 1, featured: -1, order: 1, createdAt: -1 });
designSchema.index({ finishType: 1, isPublished: 1 });
designSchema.index({ 'customizer.enabled': 1, isPublished: 1 });

designSchema.virtual('collection').get(function collectionAlias() {
  return this.collectionType;
});

designSchema.set('toJSON', {
  virtuals: true,
  transform(_doc, ret) {
    ret.collection = ret.collectionType;
    return ret;
  },
});
designSchema.set('toObject', { virtuals: true });

designSchema.pre('validate', function ensureSlug() {
  if (!this.slug && this.title) {
    this.slug = slugify(this.title);
  } else if (this.slug) {
    this.slug = slugify(this.slug);
  }
});

if (mongoose.models.Design) {
  delete mongoose.models.Design;
}
export const Design = mongoose.model('Design', designSchema);
