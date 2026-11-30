import mongoose from 'mongoose';

const PROPERTY_TYPES = [
  'apartment',
  'villa',
  'independent-house',
  'office',
  'boutique-stay',
  'other',
];

export const ENQUIRY_STATUSES = ['new', 'contacted', 'in-progress', 'completed'];

const enquirySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: 2,
      maxlength: 120,
    },
    phone: {
      type: String,
      required: [true, 'Phone is required'],
      trim: true,
      maxlength: 30,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      trim: true,
      lowercase: true,
      maxlength: 160,
    },
    propertyType: {
      type: String,
      required: [true, 'Property type is required'],
      trim: true,
      enum: PROPERTY_TYPES,
    },
    location: {
      type: String,
      required: [true, 'Location is required'],
      trim: true,
      maxlength: 160,
    },
    requirements: {
      type: String,
      required: [true, 'Requirements are required'],
      trim: true,
      minlength: 20,
      maxlength: 4000,
    },
    status: {
      type: String,
      enum: ENQUIRY_STATUSES,
      default: 'new',
    },
    adminNotes: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: '',
    },
  },
  { timestamps: true },
);

enquirySchema.index({ status: 1, createdAt: -1 });
enquirySchema.index({ email: 1, createdAt: -1 });

export const Enquiry = mongoose.models.Enquiry || mongoose.model('Enquiry', enquirySchema);
export const ENQUIRY_PROPERTY_TYPES = PROPERTY_TYPES;
