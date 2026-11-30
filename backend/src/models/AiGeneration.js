import mongoose from 'mongoose';

const mediaSchema = new mongoose.Schema(
  {
    src: { type: String, required: true, trim: true },
    alt: { type: String, trim: true, default: '' },
    publicId: { type: String, trim: true, default: '' },
    provider: {
      type: String,
      enum: ['cloudinary', 'local', ''],
      default: 'local',
    },
    mime: { type: String, trim: true, default: 'image/png' },
    localSrc: { type: String, trim: true, default: '' },
  },
  { _id: false },
);

const aiGenerationSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ['ai-visualizer', 'customizer-preview'],
      default: 'ai-visualizer',
      index: true,
    },
    title: { type: String, trim: true, maxlength: 200, default: '' },
    roomType: { type: String, trim: true, maxlength: 80, default: '' },
    roomLabel: { type: String, trim: true, maxlength: 120, default: '' },
    colors: { type: mongoose.Schema.Types.Mixed, default: {} },
    colorCombo: { type: [mongoose.Schema.Types.Mixed], default: [] },
    notes: { type: String, trim: true, maxlength: 1000, default: '' },
    prompt: { type: String, trim: true, maxlength: 8000, default: '' },
    engine: { type: String, trim: true, maxlength: 120, default: '' },
    designSlug: { type: String, trim: true, maxlength: 180, default: '' },
    designTitle: { type: String, trim: true, maxlength: 200, default: '' },
    selections: { type: mongoose.Schema.Types.Mixed, default: {} },
    sourceImage: { type: mediaSchema, default: undefined },
    image: { type: mediaSchema, required: true },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Admin',
      default: null,
    },
  },
  { timestamps: true },
);

aiGenerationSchema.index({ createdAt: -1 });
aiGenerationSchema.index({ type: 1, createdAt: -1 });

export const AiGeneration =
  mongoose.models.AiGeneration || mongoose.model('AiGeneration', aiGenerationSchema);
