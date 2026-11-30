import mongoose from 'mongoose';

const socialLinkSchema = new mongoose.Schema(
  {
    label: { type: String, trim: true, required: true, maxlength: 60 },
    href: { type: String, trim: true, required: true, maxlength: 300 },
  },
  { _id: false },
);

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

const websiteSettingsSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      required: true,
      unique: true,
      default: 'default',
      immutable: true,
    },
    brandName: {
      type: String,
      trim: true,
      default: 'J&J Interiors',
      maxlength: 120,
    },
    tagline: {
      type: String,
      trim: true,
      default: 'Interior design for homes that feel considered and lasting.',
      maxlength: 200,
    },
    locationLabel: {
      type: String,
      trim: true,
      default: 'Ameenpur, Hyderabad',
      maxlength: 120,
    },
    googleBusinessUrl: {
      type: String,
      trim: true,
      default: 'https://www.google.com/search?q=j+and+j+interiors',
      maxlength: 500,
    },
    googleReviewCount: {
      type: Number,
      default: 17,
      min: 0,
    },
    directionsUrl: {
      type: String,
      trim: true,
      default:
        'https://www.google.com/maps/dir/?api=1&destination=G8FW%2BRWR%2C%20Coca%20Cola%20Road%2C%20Srivani%20Nagar%2C%20Ganesh%20Nagar%2C%20Ameenpur%2C%20Hyderabad%2C%20Telangana%20502033',
      maxlength: 800,
    },
    logo: {
      type: mediaSchema,
      default: () => ({
        src: '/logo/jnj-logo.png',
        alt: 'J&J Interiors',
        publicId: '',
        provider: 'local',
      }),
    },
    favicon: {
      type: mediaSchema,
      default: () => ({
        src: '/logo/jnj-logo.png',
        alt: 'J&J Interiors favicon',
        publicId: '',
        provider: 'local',
      }),
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      default: 'hello@jnjinteriors.com',
      maxlength: 160,
    },
    phone: {
      type: String,
      trim: true,
      default: '+91 98666 51599',
      maxlength: 40,
    },
    whatsappNumber: {
      type: String,
      trim: true,
      default: '919866651599',
      maxlength: 30,
    },
    hours: {
      type: String,
      trim: true,
      default: 'Open daily · Closes at 7:00 PM',
      maxlength: 120,
    },
    addressLines: {
      type: [String],
      default: [
        'G8FW+RWR, Coca Cola Road',
        'Srivani Nagar, Ganesh Nagar, Ameenpur',
        'Hyderabad, Telangana 502033',
      ],
    },
    addressText: {
      type: String,
      trim: true,
      default:
        'G8FW+RWR, Coca Cola Road, Srivani Nagar, Ganesh Nagar, Ameenpur, Hyderabad, Telangana 502033',
      maxlength: 300,
    },
    social: {
      type: [socialLinkSchema],
      default: [
        { label: 'Instagram', href: 'https://www.instagram.com/jjinteriors_designs/' },
        { label: 'YouTube', href: 'https://www.youtube.com/channel/UC7SQrhCTo66lihAFHzrsmDQ' },
      ],
    },
    hero: {
      eyebrow: {
        type: String,
        trim: true,
        default: 'Interior Architecture Studio',
        maxlength: 80,
      },
      headline: {
        type: String,
        trim: true,
        default: 'Designing Spaces. Creating Experiences.',
        maxlength: 160,
      },
      description: {
        type: String,
        trim: true,
        default:
          'Thoughtful interiors for residences and private retreats, composed with quiet luxury and lasting material honesty.',
        maxlength: 400,
      },
      image: {
        type: mediaSchema,
        default: () => ({
          src: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fm=webp&fit=crop&w=2400&q=80',
          alt: 'Sunlit living room with linen seating and walnut millwork',
        }),
      },
      primaryCtaLabel: {
        type: String,
        trim: true,
        default: 'Explore Projects',
        maxlength: 60,
      },
      secondaryCtaLabel: {
        type: String,
        trim: true,
        default: 'Book a Consultation',
        maxlength: 60,
      },
    },
    footer: {
      tagline: {
        type: String,
        trim: true,
        default: 'Spaces, composed with care.',
        maxlength: 200,
      },
      note: {
        type: String,
        trim: true,
        default: 'Private consultations by appointment.',
        maxlength: 240,
      },
    },
    map: {
      embedUrl: {
        type: String,
        trim: true,
        default:
          'https://maps.google.com/maps?q=G8FW%2BRWR%2C%20Coca%20Cola%20Road%2C%20Ameenpur%2C%20Hyderabad&t=&z=16&ie=UTF8&iwloc=&output=embed',
      },
      query: {
        type: String,
        trim: true,
        default: 'J&J Interiors, Coca Cola Road, Ameenpur, Hyderabad',
      },
      lat: { type: Number, default: 17.5248 },
      lng: { type: Number, default: 78.2724 },
    },
    seo: {
      title: {
        type: String,
        trim: true,
        default: 'J&J Interiors | Interior Design Studio in Ameenpur, Hyderabad',
        maxlength: 160,
      },
      description: {
        type: String,
        trim: true,
        default:
          'J&J Interiors is an interior design studio in Ameenpur, Hyderabad, creating warm, considered residential spaces.',
        maxlength: 320,
      },
    },
    consultation: {
      eyebrow: { type: String, trim: true, default: 'Begin Here' },
      title: {
        type: String,
        trim: true,
        default: 'Let’s shape a space that feels unmistakably yours.',
      },
      body: {
        type: String,
        trim: true,
        default:
          'Share a few details about your project. We respond within two business days with next steps for a private consultation.',
      },
      image: {
        type: mediaSchema,
        default: () => ({
          src: '/images/living-modern.jpg',
          alt: 'Quiet consultation corner with timber, marble, and soft seating',
        }),
      },
    },
  },
  { timestamps: true },
);

export const WebsiteSettings =
  mongoose.models.WebsiteSettings || mongoose.model('WebsiteSettings', websiteSettingsSchema);
