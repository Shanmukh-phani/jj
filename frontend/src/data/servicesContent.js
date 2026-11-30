/**
 * Services page chrome and fallback service cards.
 */

import { studioImages } from './studioImages.js'

export const servicesPageContent = {
  eyebrow: 'Capabilities',
  title: 'Interior services shaped around how you live.',
  subtitle:
    'From complete homes to a single room, each engagement is guided by proportion, material honesty, and lasting craft.',
  heroImage: studioImages.completeHome,
  cta: {
    title: 'Not sure where to begin?',
    body: 'Share a few details about your property and we will recommend the right starting point.',
    buttonLabel: 'Talk to the studio',
    href: '/contact',
  },
}

export const services = [
  {
    id: 'svc-complete-home',
    slug: 'complete-home-interiors',
    title: 'Complete Home Interiors',
    summary: 'End-to-end design for every room, threshold, and finish across the home.',
    description:
      'A cohesive interior language carried from entrance to terrace—space planning, materials, lighting, joinery, and styling as one composition.',
    image: studioImages.openPlan,
  },
  {
    id: 'svc-modular-kitchens',
    slug: 'modular-kitchens',
    title: 'Modular Kitchens',
    summary: 'Culinary rooms designed as architecture, not appliances alone.',
    description:
      'Modular systems refined with stone, timber, and bronze detailing—organized for daily ritual and enduring beauty.',
    image: studioImages.kitchenWarm,
  },
  {
    id: 'svc-bedroom',
    slug: 'bedroom-interiors',
    title: 'Bedroom Interiors',
    summary: 'Restful suites composed for calm mornings and quiet nights.',
    description:
      'Master and secondary bedrooms with considered storage, soft lighting, textiles, and proportions that invite rest.',
    image: studioImages.bedroomSuite,
  },
  {
    id: 'svc-living',
    slug: 'living-room-interiors',
    title: 'Living Room Interiors',
    summary: 'Gathering rooms shaped by light, seating, and material warmth.',
    description:
      'Living spaces that balance conversation, solitude, and display—without visual noise or fleeting trends.',
    image: studioImages.livingRefined,
  },
  {
    id: 'svc-wardrobe',
    slug: 'wardrobe-design',
    title: 'Wardrobe Design',
    summary: 'Bespoke storage that disappears into the architecture.',
    description:
      'Walk-in and sliding wardrobe systems planned for daily ease, with quiet illumination and precise joinery.',
    image: studioImages.wardrobeJoinery,
  },
  {
    id: 'svc-false-ceiling',
    slug: 'false-ceiling',
    title: 'False Ceiling',
    summary: 'Ceilings that shape light, acoustics, and atmosphere.',
    description:
      'Layered ceiling compositions with cove lighting, clean geometry, and finishes that feel intentional rather than decorative.',
    image: studioImages.falseCeiling,
  },
  {
    id: 'svc-tv-unit',
    slug: 'tv-unit-design',
    title: 'TV Unit Design',
    summary: 'Media walls that conceal technology and hold the room.',
    description:
      'Sculptural TV units and fluted panels that integrate storage, display, and ambient light into one calm elevation.',
    image: studioImages.tvUnit,
  },
  {
    id: 'svc-pooja',
    slug: 'pooja-room-design',
    title: 'Pooja Room Design',
    summary: 'Sacred alcoves finished with warmth and restraint.',
    description:
      'Pooja rooms and niches crafted in timber and soft stone, with light directed for ritual rather than display.',
    image: studioImages.poojaQuiet,
  },
  {
    id: 'svc-custom-furniture',
    slug: 'custom-furniture',
    title: 'Custom Furniture',
    summary: 'Pieces made for the room, not chosen from a catalogue.',
    description:
      'Bespoke tables, seating, and cabinetry designed with the same material language as the architecture around them.',
    image: studioImages.timberWarm,
  },
]
