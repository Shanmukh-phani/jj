import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { env } from '../config/env.js';
import { Admin } from '../models/Admin.js';
import { Category } from '../models/Category.js';
import { Enquiry } from '../models/Enquiry.js';
import { Project } from '../models/Project.js';
import { Service } from '../models/Service.js';
import { Testimonial } from '../models/Testimonial.js';
import { GalleryItem } from '../models/GalleryItem.js';
import { Design } from '../models/Design.js';
import { WebsiteSettings } from '../models/WebsiteSettings.js';
import { slugify } from '../utils/slugify.js';
import { designSeed } from './designSeedData.js';
import { customizerBySlug } from './customizerSeedData.js';

const local = (file) => `/images/${file}`;

const media = (file, alt) => ({
  src: local(file),
  alt,
  publicId: '',
  provider: 'local',
});

const serviceImages = [
  media('contemporary-home.jpg', 'Complete home living interior'),
  media('luxury-gold-white.webp', 'Warm material finishes for modular kitchens'),
  media('living-portrait-walnut.webp', 'Calm bedroom suite interior'),
  media('interior-01.jpeg', 'Living room interior'),
  media('interior-05.jpeg', 'Custom wardrobe joinery'),
  media('home-design.jpg', 'False ceiling and media wall lighting'),
  media('tv-unit-mandir.jpg', 'TV unit design'),
  media('pooja-unit-white.jpg', 'Pooja room interior'),
  media('living-eclectic.avif', 'Custom furniture vignette'),
];

const gallerySeed = [
  {
    title: 'Luxury living lounge',
    category: 'Living Room',
    caption: 'Warm lighting and refined residential seating.',
    image: media('living-luxury.avif', 'Luxury living room interior'),
  },
  {
    title: 'Cream living pavilion',
    category: 'Living Room',
    caption: 'Soft neutrals and layered comfort.',
    image: media('living-portrait-cream.webp', 'Cream living room interior'),
  },
  {
    title: 'Walnut living portrait',
    category: 'Living Room',
    caption: 'Walnut finishes with quiet seating.',
    image: media('living-portrait-walnut.webp', 'Walnut-toned living interior'),
  },
  {
    title: 'Timber feature lounge',
    category: 'Living Room',
    caption: 'Walnut slats, marble shelf, soft chairs.',
    image: media('living-modern.jpg', 'Modern living corner with walnut slats'),
  },
  {
    title: 'Contemporary gathering room',
    category: 'Living Room',
    caption: 'Sectional seating and balcony light.',
    image: media('contemporary-home.jpg', 'Contemporary living room interior'),
  },
  {
    title: 'Family sitting room',
    category: 'Living Room',
    caption: 'Everyday comfort with warm atmosphere.',
    image: media('sitting-room.webp', 'Residential sitting room'),
  },
  {
    title: 'Sage living composition',
    category: 'Living Room',
    caption: 'Woven pendants and marble table.',
    image: media('interior-01.jpeg', 'Sage green living room'),
  },
  {
    title: 'Arched niche lounge',
    category: 'Living Room',
    caption: 'Organic neutrals and soft daylight.',
    image: media('interior-03.jpeg', 'Organic living room with arched niche'),
  },
  {
    title: 'Marble foyer',
    category: 'Complete Home Interiors',
    caption: 'Walnut stair and sculptural lounge chairs.',
    image: media('interior-00.jpeg', 'Marble foyer interior'),
  },
  {
    title: 'Media wall with cove light',
    category: 'TV Units',
    caption: 'Walnut TV panel and false ceiling glow.',
    image: media('home-design.jpg', 'TV unit with false ceiling lighting'),
  },
  {
    title: 'TV unit with mandir',
    category: 'TV Units',
    caption: 'Minimal TV wall with integrated pooja niche.',
    image: media('tv-unit-mandir.jpg', 'TV unit with mandir design'),
  },
  {
    title: 'Marble media elevation',
    category: 'TV Units',
    caption: 'Floating console and warm LED framing.',
    image: media('interior-04.jpeg', 'Living room TV wall with marble panels'),
  },
  {
    title: 'Walnut entertainment wall',
    category: 'TV Units',
    caption: 'Full-height joinery with display niches.',
    image: media('interior-05.jpeg', 'Walnut entertainment unit'),
  },
  {
    title: 'TV and pooja wall',
    category: 'TV Units',
    caption: 'Combined living elevation with jali detail.',
    image: media('interior-06.jpeg', 'Combined TV and pooja wall'),
  },
  {
    title: 'White pooja unit',
    category: 'Pooja Room',
    caption: 'Marble finish, storage, and serene light.',
    image: media('pooja-unit-white.jpg', 'White pooja unit with storage'),
  },
  {
    title: 'Ivory and gold lounge',
    category: 'Complete Home Interiors',
    caption: 'Marble, gold accents, and soft seating.',
    image: media('luxury-gold-white.webp', 'Luxury ivory and gold interior'),
  },
  {
    title: 'Sectional with timber table',
    category: 'Living Room',
    caption: 'Modular sofa and indoor planting.',
    image: media('living-sectional.avif', 'Living room sectional with wooden table'),
  },
  {
    title: 'Eclectic armchair vignette',
    category: 'Living Room',
    caption: 'Furniture finishes and plant styling.',
    image: media('living-eclectic.avif', 'Eclectic living room furniture vignette'),
  },
  {
    title: 'Velvet armchair detail',
    category: 'Living Room',
    caption: 'Textile and artwork material story.',
    image: media('velvet-armchair.avif', 'Velvet armchair and picture frame'),
  },
  {
    title: 'Colourful apartment lounge',
    category: 'Living Room',
    caption: 'Bold sofa against modern apartment walls.',
    image: media('living-orange-sofa.jpg', 'Modern apartment with orange sofa'),
  },
  {
    title: 'Charcoal wall lounge',
    category: 'Living Room',
    caption: 'Minimal sofa against a dark feature wall.',
    image: media('interior-02.jpeg', 'Minimal living room with charcoal wall'),
  },
];

const categories = [
  'Living Room',
  'Modular Kitchen',
  'Master Bedroom',
  'Kids Bedroom',
  'Wardrobes',
  'TV Units',
  'Pooja Room',
  'Dining Room',
  'Complete Home Interiors',
];

const services = [
  {
    title: 'Complete Home Interiors',
    summary: 'End-to-end design for every room, threshold, and finish across the home.',
    description:
      'A cohesive interior language carried from entrance to terrace—space planning, materials, lighting, joinery, and styling as one composition.',
  },
  {
    title: 'Modular Kitchens',
    summary: 'Culinary rooms designed as architecture, not appliances alone.',
    description:
      'Modular systems refined with stone, timber, and bronze detailing—organized for daily ritual and enduring beauty.',
  },
  {
    title: 'Bedroom Interiors',
    summary: 'Restful suites composed for calm mornings and quiet nights.',
    description:
      'Master and secondary bedrooms with considered storage, soft lighting, textiles, and proportions that invite rest.',
  },
  {
    title: 'Living Room Interiors',
    summary: 'Gathering rooms shaped by light, seating, and material warmth.',
    description:
      'Living spaces that balance conversation, solitude, and display—without visual noise or fleeting trends.',
  },
  {
    title: 'Wardrobe Design',
    summary: 'Bespoke storage that disappears into the architecture.',
    description:
      'Walk-in and sliding wardrobe systems planned for daily ease, with quiet illumination and precise joinery.',
  },
  {
    title: 'False Ceiling',
    summary: 'Ceilings that shape light, acoustics, and atmosphere.',
    description:
      'Layered ceiling compositions with cove lighting, clean geometry, and finishes that feel intentional rather than decorative.',
  },
  {
    title: 'TV Unit Design',
    summary: 'Media walls that conceal technology and hold the room.',
    description:
      'Sculptural TV units and panels that integrate storage, display, and ambient light into one calm elevation.',
  },
  {
    title: 'Pooja Room Design',
    summary: 'Sacred alcoves finished with warmth and restraint.',
    description:
      'Pooja rooms and niches crafted in timber and soft stone, with light directed for ritual rather than display.',
  },
  {
    title: 'Custom Furniture',
    summary: 'Pieces made for the room, not chosen from a catalogue.',
    description:
      'Bespoke tables, seating, and cabinetry designed with the same material language as the architecture around them.',
  },
];

const testimonials = [
  {
    name: 'Ananya Reddy',
    role: 'Rosewood Residence',
    quote:
      'J & J did not decorate our home—they composed it. Every morning the light feels intentional.',
  },
  {
    name: 'Marcus Chen',
    role: 'Atelier Suite',
    quote:
      'Their process was precise without being rigid. The suite now photographs beautifully, yet guests say it feels deeply restful.',
  },
];

async function upsertAdmin() {
  const email = env.seedAdmin.email.toLowerCase();
  let admin = await Admin.findOne({ email }).select('+password');

  if (!admin) {
    admin = await Admin.create({
      name: env.seedAdmin.name,
      email,
      password: env.seedAdmin.password,
      role: 'admin',
      isActive: true,
    });
    return admin;
  }

  admin.name = env.seedAdmin.name;
  admin.role = 'admin';
  admin.isActive = true;
  admin.password = env.seedAdmin.password;
  await admin.save();
  return admin;
}

async function seed() {
  await connectDB();
  await upsertAdmin();

  await WebsiteSettings.findOneAndUpdate(
    { key: 'default' },
    {
      $setOnInsert: { key: 'default' },
      $set: {
        brandName: 'J&J Interiors',
        tagline: 'Interior design for homes that feel considered and lasting.',
        locationLabel: 'Ameenpur, Hyderabad',
        googleBusinessUrl: 'https://www.google.com/search?q=j+and+j+interiors',
        googleReviewCount: 17,
        directionsUrl:
          'https://www.google.com/maps/dir/?api=1&destination=G8FW%2BRWR%2C%20Coca%20Cola%20Road%2C%20Srivani%20Nagar%2C%20Ganesh%20Nagar%2C%20Ameenpur%2C%20Hyderabad%2C%20Telangana%20502033',
        email: 'hello@jnjinteriors.com',
        phone: '+91 98666 51599',
        whatsappNumber: '919866651599',
        logo: {
          src: '/logo/jnj-logo.png',
          alt: 'J&J Interiors',
          publicId: '',
          provider: 'local',
        },
        favicon: {
          src: '/logo/jnj-logo.png',
          alt: 'J&J Interiors favicon',
          publicId: '',
          provider: 'local',
        },
        social: [
          { label: 'Instagram', href: 'https://www.instagram.com/jjinteriors_designs/' },
          { label: 'YouTube', href: 'https://www.youtube.com/channel/UC7SQrhCTo66lihAFHzrsmDQ' },
        ],
        hours: 'Open daily · Closes at 7:00 PM',
        addressLines: [
          'G8FW+RWR, Coca Cola Road',
          'Srivani Nagar, Ganesh Nagar, Ameenpur',
          'Hyderabad, Telangana 502033',
        ],
        addressText:
          'G8FW+RWR, Coca Cola Road, Srivani Nagar, Ganesh Nagar, Ameenpur, Hyderabad, Telangana 502033',
        map: {
          embedUrl:
            'https://maps.google.com/maps?q=G8FW%2BRWR%2C%20Coca%20Cola%20Road%2C%20Ameenpur%2C%20Hyderabad&t=&z=16&ie=UTF8&iwloc=&output=embed',
          query: 'J&J Interiors, Coca Cola Road, Ameenpur, Hyderabad',
          lat: 17.5248,
          lng: 78.2724,
        },
        seo: {
          title: 'J&J Interiors | Interior Design Studio in Ameenpur, Hyderabad',
          description:
            'J&J Interiors is an interior design studio in Ameenpur, Hyderabad, creating warm, considered residential spaces.',
        },
        hero: {
          eyebrow: 'Interior Design Studio · Ameenpur, Hyderabad',
          headline: 'Designing Spaces. Creating Experiences.',
          description:
            'Thoughtful interiors for residences across Hyderabad—composed with quiet luxury, lasting materials, and everyday comfort.',
          primaryCtaLabel: 'Explore Projects',
          secondaryCtaLabel: 'Book a Consultation',
          image: {
            src: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fm=webp&fit=crop&w=2400&q=80',
            alt: 'Sunlit living room with linen seating and walnut millwork',
            publicId: '',
            provider: '',
          },
        },
        footer: {
          tagline: 'Interior design for homes that feel considered and lasting.',
          note: 'Studio in Ameenpur, Hyderabad · Private consultations by appointment.',
        },
        consultation: {
          eyebrow: 'Begin Here',
          title: 'Let’s shape a space that feels unmistakably yours.',
          body: 'Share a few details about your project. We respond within two business days with next steps for a private consultation.',
          image: media('living-modern.jpg', 'Quiet consultation corner with timber, marble, and soft seating'),
        },
      },
    },
    { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true, runValidators: true },
  );

  for (const [index, name] of categories.entries()) {
    await Category.findOneAndUpdate(
      { slug: slugify(name) },
      {
        name,
        slug: slugify(name),
        description: `${name} interiors by J & J Interiors.`,
        order: index,
        isPublished: true,
      },
      { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true, runValidators: true },
    );
  }

  for (const [index, service] of services.entries()) {
    await Service.findOneAndUpdate(
      { slug: slugify(service.title) },
      {
        ...service,
        slug: slugify(service.title),
        order: index,
        isPublished: true,
        icon: ['Home', 'Lamp', 'Sofa', 'Armchair', 'Closet', 'Lightbulb', 'Tv', 'Sparkles', 'Frame'][index] || 'Sparkles',
        image: serviceImages[index] || serviceImages[0],
      },
      { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true, runValidators: true },
    );
  }

  for (const [index, item] of gallerySeed.entries()) {
    await GalleryItem.findOneAndUpdate(
      { title: item.title },
      {
        ...item,
        order: index,
        isPublished: true,
      },
      { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true, runValidators: true },
    );
  }

  for (const [index, item] of testimonials.entries()) {
    await Testimonial.findOneAndUpdate(
      { name: item.name, role: item.role },
      {
        ...item,
        order: index,
        isPublished: true,
        rating: 5,
      },
      { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true, runValidators: true },
    );
  }

  const living = await Category.findOne({ slug: 'living-room' });
  const tvUnits = await Category.findOne({ slug: 'tv-units' });
  const pooja = await Category.findOne({ slug: 'pooja-room' });
  const complete = await Category.findOne({ slug: 'complete-home-interiors' });

  const projectSeeds = [
    living && {
      slug: 'rosewood-living-pavilion',
      title: 'Rosewood Living Pavilion',
      description:
        'A sunlit living pavilion with soft plaster walls, walnut millwork, and quiet seating zones for everyday gathering.',
      location: 'Jubilee Hills, Hyderabad',
      propertyType: 'villa',
      year: '2025',
      category: living._id,
      cover: media('living-portrait-cream.webp', 'Warm cream living room interior'),
      gallery: [
        media('living-portrait-cream.webp', 'Living room overview'),
        media('interior-01.jpeg', 'Sage living composition'),
        media('sitting-room.webp', 'Sitting room atmosphere'),
      ],
      featured: true,
      isPublished: true,
      order: 0,
    },
    tvUnits && {
      slug: 'cinema-wall-ameenpur',
      title: 'Cinema Wall Ameenpur',
      description:
        'A living media wall with walnut paneling, cove lighting, and an integrated pooja niche for daily ritual.',
      location: 'Ameenpur, Hyderabad',
      propertyType: 'apartment',
      year: '2025',
      category: tvUnits._id,
      cover: media('tv-unit-mandir.jpg', 'TV unit with mandir design'),
      gallery: [
        media('tv-unit-mandir.jpg', 'TV and mandir elevation'),
        media('interior-04.jpeg', 'Marble media wall'),
        media('home-design.jpg', 'Cove-lit media wall'),
        media('interior-06.jpeg', 'Combined TV and pooja wall'),
      ],
      featured: true,
      isPublished: true,
      order: 1,
    },
    pooja && {
      slug: 'sanctum-pooja-unit',
      title: 'Sanctum Pooja Unit',
      description:
        'A serene white pooja unit with marble finish, storage drawers, and warm cove lighting for quiet devotion.',
      location: 'Secunderabad',
      propertyType: 'apartment',
      year: '2024',
      category: pooja._id,
      cover: media('pooja-unit-white.jpg', 'White pooja unit with storage'),
      gallery: [
        media('pooja-unit-white.jpg', 'Pooja unit overview'),
        media('interior-05.jpeg', 'Walnut pooja and media joinery'),
        media('interior-06.jpeg', 'Jali-framed pooja niche'),
      ],
      featured: true,
      isPublished: true,
      order: 2,
    },
    complete && {
      slug: 'casa-completa-residence',
      title: 'Casa Completa Residence',
      description:
        'A full-home interior language carried through living, foyer, media walls, and thresholds with quiet consistency.',
      location: 'Financial District, Hyderabad',
      propertyType: 'apartment',
      year: '2025',
      category: complete._id,
      cover: media('contemporary-home.jpg', 'Complete home living interior'),
      gallery: [
        media('contemporary-home.jpg', 'Living gathering room'),
        media('interior-00.jpeg', 'Marble foyer'),
        media('living-luxury.avif', 'Luxury living lounge'),
        media('living-modern.jpg', 'Timber feature lounge'),
      ],
      featured: true,
      isPublished: true,
      order: 3,
    },
  ].filter(Boolean);

  for (const project of projectSeeds) {
    await Project.findOneAndUpdate(
      { slug: project.slug },
      {
        title: project.title,
        slug: project.slug,
        description: project.description,
        location: project.location,
        propertyType: project.propertyType,
        year: project.year,
        category: project.category,
        coverImage: { ...project.cover, order: 0 },
        images: project.gallery.map((item, index) => ({ ...item, order: index })),
        featured: project.featured,
        isPublished: project.isPublished,
        order: project.order,
      },
      { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true, runValidators: true },
    );
  }

  // Remove stale Unsplash gallery rows so only local images remain.
  await GalleryItem.deleteMany({ 'image.src': { $regex: 'unsplash\\.com' } });

  for (const [index, design] of designSeed.entries()) {
    const slug = slugify(design.title);
    await Design.findOneAndUpdate(
      { slug },
      {
        title: design.title,
        slug,
        description: design.description,
        collectionType: design.collection,
        finishType: design.finishType,
        finish: design.finish,
        color: design.color,
        materials: design.materials || [],
        coverImage: { ...design.coverImage, order: 0 },
        images: (design.images || []).map((item, imageIndex) => ({
          ...item,
          order: imageIndex + 1,
        })),
        customizer: customizerBySlug[slug] || {
          enabled: false,
          canvasWidth: 1200,
          canvasHeight: 1500,
          optionGroups: [],
          layers: [],
        },
        featured: Boolean(design.featured),
        isPublished: true,
        order: design.order ?? index,
      },
      { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true, runValidators: true },
    );
  }

  const sampleEnquiries = [
    {
      name: 'Priya Mehta',
      phone: '+91 98765 11111',
      email: 'priya@example.com',
      propertyType: 'apartment',
      location: 'Banjara Hills',
      requirements:
        'Looking for bedroom and living room interiors with custom wardrobes and a calm material palette.',
      status: 'new',
    },
    {
      name: 'Rohan Kapoor',
      phone: '+91 98765 22222',
      email: 'rohan@example.com',
      propertyType: 'villa',
      location: 'Jubilee Hills',
      requirements:
        'Complete home interiors for a new villa—kitchen, living, master suite, and outdoor lounge.',
      status: 'contacted',
    },
  ];

  for (const enquiry of sampleEnquiries) {
    await Enquiry.findOneAndUpdate(
      { email: enquiry.email, name: enquiry.name },
      enquiry,
      { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true, runValidators: true },
    );
  }

  console.log('Seed completed.');
  console.log(`Admin login: ${env.seedAdmin.email}`);
  await mongoose.disconnect();
}

seed().catch(async (error) => {
  console.error('Seed failed:', error.message);
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
