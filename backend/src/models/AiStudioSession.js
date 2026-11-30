import mongoose from 'mongoose';

const mediaSchema = new mongoose.Schema(
  {
    src: { type: String, required: true, trim: true },
    alt: { type: String, trim: true, default: '' },
    publicId: { type: String, trim: true, default: '' },
    provider: { type: String, enum: ['cloudinary', 'local', ''], default: 'local' },
    mime: { type: String, trim: true, default: 'image/png' },
    localSrc: { type: String, trim: true, default: '' },
  },
  { _id: false },
);

const versionSchema = new mongoose.Schema(
  {
    index: { type: Number, required: true },
    image: { type: mediaSchema, required: true },
    maskImage: { type: mediaSchema, default: undefined },
    instruction: { type: String, trim: true, maxlength: 2000, default: '' },
    region: { type: String, trim: true, maxlength: 80, default: 'full-scene' },
    materials: { type: [String], default: [] },
    colors: { type: mongoose.Schema.Types.Mixed, default: {} },
    prompt: { type: String, trim: true, maxlength: 8000, default: '' },
    engine: { type: String, trim: true, maxlength: 160, default: '' },
    generationId: { type: mongoose.Schema.Types.ObjectId, ref: 'AiGeneration', default: null },
    status: {
      type: String,
      enum: ['ready', 'failed'],
      default: 'ready',
    },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: true },
);

const chatSchema = new mongoose.Schema(
  {
    role: { type: String, enum: ['user', 'assistant', 'system'], required: true },
    content: { type: String, trim: true, maxlength: 4000, required: true },
    versionIndex: { type: Number, default: null },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: true },
);

const aiStudioSessionSchema = new mongoose.Schema(
  {
    title: { type: String, trim: true, maxlength: 200, default: 'AI Design Studio' },
    roomType: { type: String, trim: true, maxlength: 80, default: '' },
    roomLabel: { type: String, trim: true, maxlength: 120, default: '' },
    originalImage: { type: mediaSchema, required: true },
    activeVersionIndex: { type: Number, default: 0 },
    versions: { type: [versionSchema], default: [] },
    chat: { type: [chatSchema], default: [] },
    config: {
      colors: { type: mongoose.Schema.Types.Mixed, default: {} },
      materials: { type: [String], default: [] },
      region: { type: String, default: 'full-wardrobe' },
      notes: { type: String, default: '' },
    },
    status: {
      type: String,
      enum: ['draft', 'ready', 'generating', 'failed'],
      default: 'draft',
    },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin', default: null },
  },
  { timestamps: true },
);

aiStudioSessionSchema.index({ createdAt: -1 });
aiStudioSessionSchema.index({ createdBy: 1, createdAt: -1 });

export const AiStudioSession =
  mongoose.models.AiStudioSession || mongoose.model('AiStudioSession', aiStudioSessionSchema);
